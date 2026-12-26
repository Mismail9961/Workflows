import { z } from "zod";

export const emailSchema = z.string().trim().max(254)
  .regex(/^[^\s@]+@[^\s@]+\.[^\s@]+$/, "Enter an email address like name@company.com.")
  .transform((v) => v.toLowerCase());
export const passwordSchema = z.string().min(8, "Use at least 8 characters.").max(200, "Use at most 200 characters.");
export const nameSchema = z.string().trim().min(1, "Enter your full name.").max(80, "Use at most 80 characters.");
export const workspaceNameSchema = z.string().trim().min(1, "Give your workspace a name.").max(80, "Use at most 80 characters.");

/** Roles that can be given to someone. There is no way to hand out Owner. */
export const ASSIGNABLE_ROLES = ["admin", "builder", "operator", "viewer"] as const;
export const roleSchema = z.enum(ASSIGNABLE_ROLES, "Choose a role.");
export const idSchema = z.uuid();

/** What a form gets back. `errors` is keyed by field name. */
export type FormResult = { error?: string; errors?: Record<string, string>; notice?: string };

export function fieldErrors(error: z.ZodError): FormResult {
  const errors: Record<string, string> = {};
  for (const issue of error.issues) errors[String(issue.path[0])] ??= issue.message;
  return { errors };
}

/** Only paths inside this app, so a link cannot send people to another site after login. */
export function safeNext(value: unknown): string | undefined {
  if (typeof value !== "string" || !/^\/[a-z]/i.test(value) || /[\\\s]/.test(value)) return undefined;
  return value;
}
