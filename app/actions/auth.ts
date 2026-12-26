"use server";

import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { z } from "zod";
import * as accounts from "@/lib/auth/accounts";
import { signIn, signOut, SignInError } from "@/lib/auth/auth";
import { clientIp } from "@/lib/auth/request";
import { emailSchema, fieldErrors, nameSchema, passwordSchema, safeNext, type FormResult } from "@/lib/auth/schemas";
import { getUser } from "@/lib/auth/session";
import { endSession } from "@/lib/auth/sessions";

const TOO_MANY = "Too many tries. Wait 15 minutes, then try again.";
const EXPIRED = "This link has expired or was already used.";
const PENDING_COOKIE = "pending_signup";
const loginSchema = z.object({ email: emailSchema, password: z.string().min(1, "Enter your password.").max(200, "Use at most 200 characters.") });
const signupSchema = z.object({ name: nameSchema, email: emailSchema, password: passwordSchema });

const allowed = async (action: string, who: string) => accounts.allowAttempt(action, who, clientIp(await headers()));

/** Remembers who is waiting for a confirmation email, so "Resend" works without putting the email in the URL. */
async function waitForConfirmation(email: string, next?: string): Promise<never> {
  (await cookies()).set(PENDING_COOKIE, JSON.stringify({ email, next }), {
    httpOnly: true, sameSite: "lax", secure: process.env.APP_URL?.startsWith("https://"), maxAge: 24 * 60 * 60,
  });
  redirect("/verify-email");
}

export async function login(data: FormData): Promise<FormResult> {
  const input = loginSchema.safeParse(Object.fromEntries(data));
  if (!input.success) return fieldErrors(input.error);
  const next = safeNext(data.get("next"));
  try {
    await signIn("credentials", { ...input.data, redirect: false });
  } catch (error) {
    if (!(error instanceof SignInError)) throw error;
    if (error.code === "too_many") return { error: TOO_MANY };
    if (error.code === "wrong") return { error: "That email and password do not match." };
    await accounts.resendConfirmation(input.data.email, next);
    await waitForConfirmation(input.data.email, next);
  }
  redirect(next ?? "/dashboard");
}

export async function signup(data: FormData): Promise<FormResult> {
  const input = signupSchema.safeParse(Object.fromEntries(data));
  if (!input.success) return fieldErrors(input.error);
  if (!(await allowed("signup", input.data.email))) return { error: TOO_MANY };
  const next = safeNext(data.get("next"));
  await accounts.signUp({ ...input.data, next });
  return waitForConfirmation(input.data.email, next);
}

export async function resendConfirmation(): Promise<FormResult> {
  const pending = z.object({ email: emailSchema, next: z.string().optional() })
    .safeParse(JSON.parse((await cookies()).get(PENDING_COOKIE)?.value ?? "{}"));
  if (!pending.success) return { error: "Log in with your email and password to get a new link." };
  if (!(await allowed("resend", pending.data.email))) return { error: TOO_MANY };
  await accounts.resendConfirmation(pending.data.email, safeNext(pending.data.next));
  return { notice: "If your account still needs confirming, a new email is on its way." };
}

/** Asks for the password too: the link alone must not activate an account someone else set up with this email. */
export async function verifyEmail(data: FormData): Promise<FormResult> {
  const token = String(data.get("token") ?? "");
  const password = String(data.get("password") ?? "").slice(0, 201);
  const email = await accounts.tokenEmail(token, "verify");
  if (!email) return { error: `${EXPIRED} Log in to get a new one.` };
  if (!(await allowed("verify", email))) return { error: TOO_MANY };
  const check = await accounts.checkPassword(email, password);
  if (check.status === "wrong") return { errors: { password: "That is not the password you signed up with. You can reset it instead." } };
  if (!(await accounts.confirmEmail(token))) return { error: `${EXPIRED} Log in to get a new one.` };
  (await cookies()).delete(PENDING_COOKIE);
  await signIn("credentials", { email, password, redirect: false });
  redirect(safeNext(data.get("next")) ?? "/dashboard");
}

export async function forgotPassword(data: FormData): Promise<FormResult> {
  const email = emailSchema.safeParse(data.get("email"));
  if (!email.success) return { errors: { email: email.error.issues[0]!.message } };
  if (!(await allowed("forgot", email.data))) return { error: TOO_MANY };
  await accounts.requestPasswordReset(email.data);
  return { notice: "If an account exists for that email, a link is on its way." };
}

export async function resetPassword(data: FormData): Promise<FormResult> {
  const password = passwordSchema.safeParse(data.get("password"));
  if (!password.success) return { errors: { password: password.error.issues[0]!.message } };
  if (!(await accounts.resetPassword(String(data.get("token") ?? ""), password.data))) return { error: `${EXPIRED} Ask for a new one.` };
  redirect("/login?saved=password");
}

export async function logout(): Promise<void> {
  const user = await getUser();
  if (user) await endSession(user);
  await signOut({ redirect: false });
  redirect("/login");
}
