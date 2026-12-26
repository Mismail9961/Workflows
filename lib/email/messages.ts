import { requireEnv } from "@/lib/env";
import { sendEmail } from "./send";

function link(path: string, params: Record<string, string | undefined> = {}) {
  const url = new URL(path, requireEnv("APP_URL"));
  for (const [key, value] of Object.entries(params)) if (value) url.searchParams.set(key, value);
  return url.toString();
}

export const sendConfirmEmail = (to: string, token: string, next?: string) => sendEmail({
  to, subject: "Confirm your email",
  text: `Open this link to finish creating your account. It works for 24 hours.\n${link("/verify-email", { token, next })}\n\nIf you did not sign up, ignore this email.`,
});

export const sendAlreadyRegistered = (to: string) => sendEmail({
  to, subject: "You already have an account",
  text: `Someone tried to sign up with this email, but it already has an account.\nLog in: ${link("/login")}\nForgot your password? ${link("/forgot-password")}`,
});

export const sendResetEmail = (to: string, token: string) => sendEmail({
  to, subject: "Reset your password",
  text: `Open this link to choose a new password. It works for 1 hour.\n${link("/reset-password", { token })}\n\nIf you did not ask for this, ignore this email.`,
});

export const sendInvitation = (to: string, token: string, inviter: string, workspace: string, role: string) => sendEmail({
  to, subject: `${inviter} invited you to ${workspace}`,
  text: `You have been invited to join ${workspace} as ${role}. The link works for 7 days.\n${link(`/invite/${token}`)}`,
});

export const sendAlert = (to: string, title: string, body: string, path: string) => sendEmail({
  to, subject: title.replace(/[\r\n]+/g, " "),
  text: `${body}\n\nOpen it: ${link(path)}\n\nChoose which emails you get: ${link("/notifications")}`,
});
