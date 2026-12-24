import { dbAs } from "@/lib/db/sql";

export type SessionUser = { id: string; email: string; name: string; sessionId: string };
export type Device = { id: string; device: string; signedInAt: Date; current: boolean };

export async function createSession(userId: string, userAgent: string): Promise<string> {
  const [row] = await dbAs({ userId }, async (tx) => {
    await tx`delete from user_sessions where user_id = ${userId} and expires_at < now()`;
    return tx`insert into user_sessions (user_id, user_agent) values (${userId}, ${userAgent.slice(0, 300)}) returning id`;
  });
  return row!.id;
}

/** Null when the session was signed out, expired, or belongs to a deleted account. */
export async function loadSessionUser(userId: string, sessionId: string): Promise<SessionUser | null> {
  const [row] = await dbAs({ userId }, (tx) => tx<SessionUser[]>`
    select u.id, u.email, u.name, s.id as "sessionId" from user_sessions s join users u on u.id = s.user_id
    where s.id = ${sessionId} and s.user_id = ${userId} and s.expires_at > now()`);
  return row ? { ...row } : null;
}

export const endSession = (user: SessionUser) =>
  dbAs({ userId: user.id }, (tx) => tx`delete from user_sessions where id = ${user.sessionId}`);

export const endOtherSessions = (user: SessionUser) =>
  dbAs({ userId: user.id }, (tx) => tx`delete from user_sessions where user_id = ${user.id} and id <> ${user.sessionId}`);

export async function listDevices(user: SessionUser): Promise<Device[]> {
  const rows = await dbAs({ userId: user.id }, (tx) => tx`select id, user_agent, created_at from user_sessions
    where user_id = ${user.id} and expires_at > now() order by created_at desc`);
  return rows.map((r) => ({ id: r.id, device: deviceName(r.user_agent), signedInAt: r.created_at, current: r.id === user.sessionId }));
}

/** A rough name for people to recognise, not an exact parser. Order matters: Edge also says "Chrome". */
export function deviceName(userAgent: string): string {
  const find = (pairs: [RegExp, string][]) => pairs.find(([pattern]) => pattern.test(userAgent))?.[1];
  const browser = find([[/Edg\//, "Edge"], [/Firefox\//, "Firefox"], [/Chrome\//, "Chrome"], [/Safari\//, "Safari"]]);
  const system = find([[/iPhone|iPad/, "iOS"], [/Android/, "Android"], [/Windows/, "Windows"], [/Mac OS/, "Mac"], [/Linux/, "Linux"]]);
  return [browser, system].filter(Boolean).join(" on ") || "Unknown device";
}
