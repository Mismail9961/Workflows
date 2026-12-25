import type { Member } from "@/lib/auth/member";
import { dbAs } from "@/lib/db/sql";
import { StepError } from "@/lib/workflow/node";
import { checkKey } from "./api-key";
import { markBroken, openLogin } from "./login";
import { checkLogin, http, isOAuthProvider, type Http } from "./providers";
import { getConnection, markTested } from "./store";
import { ConnectionError, type KeySettings } from "./types";

/** Null when it works, otherwise what is wrong. Changes nothing at the other service. */
export async function testConnection(member: Member, id: string, send: Http = http): Promise<string | null> {
  const connection = await getConnection(member, id);
  if (!connection) return "This account was removed.";
  try {
    const login = await openLogin((run) => dbAs(member, run), member.workspaceId, id, send);
    if (isOAuthProvider(login.connector)) await checkLogin(login.connector, login.secret, send);
    else await checkKey(connection.settings as KeySettings, login.secret);
    await markTested(member, id);
    return null;
  } catch (error) {
    if (error instanceof ConnectionError && error.reconnect) await dbAs(member, (tx) => markBroken(tx, member.workspaceId, id));
    if (error instanceof ConnectionError || error instanceof StepError) return error.message;
    throw error;
  }
}
