import type { Connector } from "@/lib/workflow/node";

export type OAuthProvider = "google" | "slack";
export type ConnectionStatus = "connected" | "needs_reconnect";

/** What people may see about a connection. Never holds a secret. */
export type Connection = {
  id: string; connector: Connector; name: string; account: string | null; status: ConnectionStatus; lastTestedAt: Date | null;
};
/** For services with a key: the only host it may be sent to, and how. */
export type KeySettings = { url: string; host: string; header: string; prefix: string };

export type Tokens = { accessToken: string; refreshToken?: string; expiresInSeconds?: number };
export type Account = { externalId: string; label: string };

/** `reconnect` means signing in again is the only way to fix it. */
export class ConnectionError extends Error {
  constructor(message: string, readonly reconnect = false) { super(message); }
}

/** Carries what went wrong from the way back to the page that shows it. */
export const PROBLEM_COOKIE = "connect_problem";
