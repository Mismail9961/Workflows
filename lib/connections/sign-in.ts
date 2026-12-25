import type { Member } from "@/lib/auth/member";
import { hashToken, newToken } from "@/lib/auth/tokens";
import { dbAs } from "@/lib/db/sql";
import { authorizeUrl, exchangeCode, http, type Http } from "./providers";
import { saveSignIn } from "./store";
import { ConnectionError, type OAuthProvider } from "./types";

/** The address where the person gives permission. The state ties their answer to them, this workspace and one try. */
export async function startSignIn(member: Member, provider: OAuthProvider, connectionId: string | null = null): Promise<string> {
  const { token, hash } = newToken();
  const url = authorizeUrl(provider, token);
  await dbAs(member, async (tx) => {
    await tx`delete from oauth_states where workspace_id = ${member.workspaceId} and expires_at < now()`;
    await tx`insert into oauth_states (workspace_id, state_hash, connector_key, user_id, connection_id, expires_at)
      values (${member.workspaceId}, ${hash}, ${provider}, ${member.userId}, ${connectionId}, now() + interval '10 minutes')`;
  });
  return url;
}

/** Handles the way back. Returns the id of the saved connection. */
export async function finishSignIn(member: Member, provider: OAuthProvider, query: URLSearchParams, send: Http = http): Promise<string> {
  // Deleted while reading, so each state works once.
  const [state] = await dbAs(member, (tx) => tx`delete from oauth_states
    where workspace_id = ${member.workspaceId} and state_hash = ${hashToken(query.get("state") ?? "")}
      and connector_key = ${provider} and user_id = ${member.userId} returning connection_id, expires_at > now() as fresh`);
  if (!state?.fresh) throw new ConnectionError("That sign-in took too long or was started somewhere else. Try again.");
  if (query.get("error") === "access_denied") throw new ConnectionError("You did not give permission, so nothing was connected.");
  const code = query.get("code");
  if (query.has("error") || !code) throw new ConnectionError("The sign-in did not finish. Try again.");
  const { tokens, account } = await exchangeCode(provider, code, send);
  const id = await saveSignIn(member, provider, account, tokens, state.connection_id);
  if (!id) throw new ConnectionError(`You signed in as ${account.label}, which is a different account. To add it, connect it as a new account.`);
  return id;
}
