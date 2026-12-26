import { safeFetch } from "@/lib/net/safe-fetch";
import type { HttpRequest, HttpResponse } from "@/lib/workflow/node";
import { ConnectionError, type Account, type OAuthProvider, type Tokens } from "./types";

export type Http = (request: HttpRequest) => Promise<HttpResponse>;
const TIMEOUT_MS = 10_000;
export const http: Http = (request) => safeFetch(request, { timeoutMs: TIMEOUT_MS });

type Provider = {
  name: string; authorizeUrl: string; tokenUrl: string; scopes: string[]; scopeSeparator: string;
  /** Extra settings for the page where people give permission. */
  extra: Record<string, string>;
  /** Hosts its login may be sent to. */
  hosts: string[];
};

export const PROVIDERS: Record<OAuthProvider, Provider> = {
  google: {
    name: "Google", authorizeUrl: "https://accounts.google.com/o/oauth2/v2/auth", tokenUrl: "https://oauth2.googleapis.com/token",
    scopes: ["openid", "https://www.googleapis.com/auth/userinfo.email", "https://www.googleapis.com/auth/gmail.send", "https://www.googleapis.com/auth/spreadsheets"],
    scopeSeparator: " ", extra: { access_type: "offline", prompt: "consent select_account" }, // "consent" makes Google send a refresh token every time
    hosts: ["gmail.googleapis.com", "sheets.googleapis.com"],
  },
  slack: {
    name: "Slack", authorizeUrl: "https://slack.com/oauth/v2/authorize", tokenUrl: "https://slack.com/api/oauth.v2.access",
    scopes: ["chat:write", "chat:write.public"], scopeSeparator: ",", extra: {}, hosts: ["slack.com"],
  },
};

export const isOAuthProvider = (key: string): key is OAuthProvider => Object.hasOwn(PROVIDERS, key);

function client(provider: OAuthProvider) {
  const id = process.env[`${provider.toUpperCase()}_CLIENT_ID`];
  const secret = process.env[`${provider.toUpperCase()}_CLIENT_SECRET`];
  return id && secret ? { id, secret } : null;
}
/** False until the person running this app has registered it with the provider. */
export const isSetUp = (provider: OAuthProvider) => client(provider) !== null;

function requireClient(provider: OAuthProvider) {
  const found = client(provider);
  if (!found) throw new ConnectionError(`${PROVIDERS[provider].name} is not set up in this app yet.`);
  return found;
}

export const redirectUri = (provider: OAuthProvider) => new URL(`/api/connections/${provider}/callback`, process.env.APP_URL).toString();

export function authorizeUrl(provider: OAuthProvider, state: string): string {
  const { authorizeUrl: base, scopes, scopeSeparator, extra } = PROVIDERS[provider];
  return `${base}?${new URLSearchParams({
    client_id: requireClient(provider).id, redirect_uri: redirectUri(provider), response_type: "code", scope: scopes.join(scopeSeparator), state, ...extra,
  })}`;
}

type Body = Record<string, unknown>;
const asBody = (reply: HttpResponse): Body => (typeof reply.body === "object" && reply.body !== null ? (reply.body as Body) : {});
const asText = (value: unknown) => (typeof value === "string" && value ? value : undefined);

/** Never puts the provider's reply in an error, because it can hold tokens. */
async function askForTokens(provider: OAuthProvider, fields: Record<string, string>, send: Http): Promise<Tokens & { body: Body }> {
  const { id, secret } = requireClient(provider);
  const { name, tokenUrl } = PROVIDERS[provider];
  const reply = await send({
    method: "POST", url: tokenUrl, headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({ ...fields, client_id: id, client_secret: secret }).toString(),
  });
  const body = asBody(reply);
  const accessToken = asText(body.access_token);
  if (reply.status === 200 && body.ok !== false && accessToken) {
    return { accessToken, refreshToken: asText(body.refresh_token), expiresInSeconds: typeof body.expires_in === "number" ? body.expires_in : undefined, body };
  }
  const ended = ["invalid_grant", "invalid_refresh_token", "token_revoked", "token_expired", "account_inactive"].includes(String(body.error));
  throw new ConnectionError(ended ? `${name} access has ended. Reconnect the account.` : `${name} did not complete the sign-in. Try again.`, ended);
}

/** Swaps the one-time code for tokens and finds out whose account it is. */
export async function exchangeCode(provider: OAuthProvider, code: string, send: Http = http): Promise<{ tokens: Tokens; account: Account }> {
  const { body, ...tokens } = await askForTokens(provider, { grant_type: "authorization_code", code, redirect_uri: redirectUri(provider) }, send);
  const granted = new Set(String(body.scope ?? "").split(/[\s,]+/));
  const missing = PROVIDERS[provider].scopes.some((s) => !granted.has(s));
  if (missing) throw new ConnectionError(`Some permissions were not given. Connect ${PROVIDERS[provider].name} again and allow all of them.`);
  if (provider === "google" && !tokens.refreshToken) throw new ConnectionError("Google did not give lasting access. Try again.");
  return { tokens, account: provider === "google" ? await googleAccount(tokens.accessToken, send) : slackAccount(body) };
}

export const refreshTokens = async (provider: OAuthProvider, refreshToken: string, send: Http = http): Promise<Tokens> => {
  const { accessToken, refreshToken: next, expiresInSeconds } = await askForTokens(provider, { grant_type: "refresh_token", refresh_token: refreshToken }, send);
  return { accessToken, refreshToken: next, expiresInSeconds };
};

async function googleAccount(accessToken: string, send: Http): Promise<Account> {
  const reply = await send({ method: "GET", url: "https://openidconnect.googleapis.com/v1/userinfo", headers: { Authorization: `Bearer ${accessToken}` } });
  if (reply.status === 401) throw new ConnectionError("Google refused access. Reconnect the account.", true);
  const { sub, email } = asBody(reply);
  if (reply.status !== 200 || !asText(sub)) throw new ConnectionError("Google did not answer as expected. Try again.");
  return { externalId: String(sub), label: asText(email) ?? "Google account" };
}

function slackAccount(body: Body): Account {
  const team = (body.team ?? {}) as Body;
  if (!asText(team.id)) throw new ConnectionError("Choose one Slack workspace, not a whole organization.");
  return { externalId: String(team.id), label: asText(team.name) ?? "Slack workspace" };
}

/** Asks the provider whether the login still works. Changes nothing there. */
export async function checkLogin(provider: OAuthProvider, accessToken: string, send: Http = http): Promise<void> {
  if (provider === "google") return void (await googleAccount(accessToken, send));
  const reply = await send({ method: "POST", url: "https://slack.com/api/auth.test", headers: { Authorization: `Bearer ${accessToken}` } });
  const { ok, error } = asBody(reply);
  if (ok === true) return;
  const ended = isEndedLogin("slack", { status: reply.status, body: { ok, error } });
  throw new ConnectionError(ended ? "Slack refused access. Reconnect the account." : "Slack did not answer as expected. Try again.", ended);
}

/** Slack answers 200 even when it refuses. */
export function isEndedLogin(provider: OAuthProvider, reply: HttpResponse): boolean {
  if (provider === "google") return reply.status === 401;
  return ["invalid_auth", "token_revoked", "token_expired", "account_inactive", "not_authed"].includes(String(asBody(reply).error));
}

/** Google ends all access this app has to the account. Slack ends this login. */
export async function revokeAtProvider(provider: OAuthProvider, token: string, send: Http = http): Promise<boolean> {
  const url = provider === "google" ? "https://oauth2.googleapis.com/revoke" : "https://slack.com/api/auth.revoke";
  const headers: Record<string, string> = { "Content-Type": "application/x-www-form-urlencoded" };
  if (provider === "slack") headers.Authorization = `Bearer ${token}`;
  const reply = await send({ method: "POST", url, headers, body: provider === "google" ? new URLSearchParams({ token }).toString() : "" });
  return provider === "google" ? reply.status === 200 : asBody(reply).ok === true;
}
