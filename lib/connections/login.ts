import type { Tx } from "@/lib/orchestrator/types";
import { StepError, type Connector } from "@/lib/workflow/node";
import { http, isOAuthProvider, PROVIDERS, refreshTokens, type Http } from "./providers";
import { readSecrets, saveTokens } from "./secrets";
import { ConnectionError, type KeySettings } from "./types";

type RunInDb = <T>(run: (tx: Tx) => Promise<T>) => Promise<T>;
/** `secret` is only for hiding it in replies. `hosts` are the only places the headers may go. */
export type Login = { connector: Connector; headers: Record<string, string>; hosts: string[]; secret: string };

/** Renewed a little early, so it cannot run out halfway through a request. */
const EARLY_MS = 2 * 60_000;

export const markBroken = (tx: Tx, ws: string, id: string) =>
  tx`update workspace_connections set status = 'needs_reconnect' where workspace_id = ${ws} and id = ${id} and status = 'connected'`;

/**
 * The login of a saved connection, renewed when it is about to run out. Works for the web app and the worker.
 * The row stays locked while renewing, because Slack's refresh tokens work only once.
 */
export async function openLogin(db: RunInDb, ws: string, id: string, send: Http = http): Promise<Login> {
  const result = await db(async (tx): Promise<Login | ConnectionError> => {
    const [row] = await tx`select connector_key, status, settings from workspace_connections
      where workspace_id = ${ws} and id::text = ${id} for update`;
    if (!row || row.status === "revoked") return new ConnectionError("This account was removed. Choose another one.");
    if (row.status !== "connected") return new ConnectionError("This account needs reconnecting. Open Connections to fix it.", true);
    const secrets = await readSecrets(tx, ws, id);
    const connector = row.connector_key as Connector;
    if (!isOAuthProvider(connector)) {
      const { host, header, prefix } = row.settings as KeySettings;
      if (!secrets.api_key) return new ConnectionError("The key is missing. Reconnect the account.", true);
      return { connector, headers: { [header]: prefix + secrets.api_key.value }, hosts: [host], secret: secrets.api_key.value };
    }
    let token = secrets.access_token?.value;
    const expiresAt = secrets.access_token?.expiresAt;
    if (!token || (expiresAt && expiresAt.getTime() < Date.now() + EARLY_MS)) {
      try {
        if (!secrets.refresh_token) throw new ConnectionError("Access has ended. Reconnect the account.", true);
        const tokens = await refreshTokens(connector, secrets.refresh_token.value, send);
        await saveTokens(tx, ws, id, tokens);
        token = tokens.accessToken;
      } catch (error) {
        // Returned, not thrown: throwing would undo marking the connection as broken.
        if (error instanceof ConnectionError && error.reconnect) await markBroken(tx, ws, id);
        if (error instanceof ConnectionError) return error;
        throw error instanceof StepError ? new StepError(`Could not reach ${PROVIDERS[connector].name}.`, "safe") : error;
      }
    }
    return { connector, headers: { Authorization: `Bearer ${token}` }, hosts: PROVIDERS[connector].hosts, secret: token };
  });
  if (result instanceof ConnectionError) throw result;
  return result;
}
