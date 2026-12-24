import { sendAlreadyRegistered, sendConfirmEmail, sendResetEmail } from "@/lib/email/messages";
import { db, dbAs } from "@/lib/db/sql";
import { hashPassword, verifyPassword } from "./password";
import { hashToken, newToken } from "./tokens";

type FoundUser = { id: string; email: string; name: string; password_hash: string; verified: boolean };
const DAY = 24 * 60;

async function findUser(email: string) {
  const [user] = await db()<FoundUser[]>`select * from auth_find_user(${email})`;
  return user;
}

async function createToken(userId: string, kind: "verify" | "reset", minutes: number) {
  const { token, hash } = newToken();
  await db()`select auth_create_token(${userId}, ${kind}, ${hash}, ${minutes})`;
  return token;
}

/** False when there have been too many tries. Each limit is counted separately. */
export async function allowAttempt(action: string, who: string, ip: string, max = 10): Promise<boolean> {
  const limits = [[`${action}:who:${who}`, max], [`${action}:ip:${ip}`, 50]] as const;
  for (const [key, limit] of limits) {
    const [row] = await db()`select auth_allow_attempt(${key}, ${limit}, 15) as ok`;
    if (!row!.ok) return false;
  }
  return true;
}

/** The caller shows the same message either way, so nobody can test which emails have accounts. */
export async function signUp(input: { email: string; name: string; password: string; next?: string }) {
  const hash = await hashPassword(input.password);
  const [row] = await db()`select auth_sign_up(${input.email}, ${input.name}, ${hash}) as id`;
  if (!row?.id) return sendAlreadyRegistered(input.email);
  await sendConfirmEmail(input.email, await createToken(row.id, "verify", DAY), input.next);
}

export async function resendConfirmation(email: string, next?: string) {
  const user = await findUser(email);
  if (user && !user.verified) await sendConfirmEmail(user.email, await createToken(user.id, "verify", DAY), next);
}

export type PasswordCheck = { status: "ok" | "unverified"; userId: string } | { status: "wrong" };

export async function checkPassword(email: string, password: string): Promise<PasswordCheck> {
  const user = await findUser(email);
  const matches = await verifyPassword(password, user?.password_hash);
  if (!user || !matches) return { status: "wrong" };
  return { status: user.verified ? "ok" : "unverified", userId: user.id };
}

export async function tokenEmail(token: string, kind: "verify" | "reset"): Promise<string | null> {
  const [row] = await db()`select auth_token_email(${hashToken(token)}, ${kind}) as email`;
  return row!.email;
}

export async function confirmEmail(token: string): Promise<boolean> {
  const [row] = await db()`select auth_confirm_email(${hashToken(token)}) as ok`;
  return row!.ok;
}

export async function requestPasswordReset(email: string) {
  const user = await findUser(email);
  if (user) await sendResetEmail(user.email, await createToken(user.id, "reset", 60));
}

export async function resetPassword(token: string, password: string): Promise<boolean> {
  const hash = await hashPassword(password);
  const [row] = await db()`select auth_reset_password(${hashToken(token)}, ${hash}) as ok`;
  return row!.ok;
}

export async function changePassword(user: { id: string; email: string; sessionId: string }, current: string, next: string) {
  const check = await checkPassword(user.email, current);
  if (check.status === "wrong") return false;
  const hash = await hashPassword(next);
  await dbAs({ userId: user.id }, (tx) => tx`select auth_change_password(${hash}, ${user.sessionId})`);
  return true;
}

export async function renameUser(userId: string, name: string) {
  await dbAs({ userId }, (tx) => tx`update users set name = ${name} where id = ${userId}`);
}
