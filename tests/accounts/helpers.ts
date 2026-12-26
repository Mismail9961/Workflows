import { randomUUID } from "node:crypto";
import { vi } from "vitest";
import postgres from "postgres";
import type { Email } from "@/lib/email/send";
import { testUrl } from "../isolation/urls";

// The code under test reads these, so point them at the throwaway database.
process.env.DATABASE_URL = testUrl("DATABASE_URL");
process.env.APP_URL = "https://app.example.com";

export const admin = postgres(testUrl("DATABASE_ADMIN_URL"), { max: 2, onnotice: () => {} });
export const outbox: Email[] = [];
vi.mock("@/lib/email/send", () => ({ sendEmail: async (email: Email) => { outbox.push(email); } }));

export const newEmail = () => `${randomUUID()}@example.com`;
export const PASSWORD = "correct horse battery";

/** The token from the latest email to this address. */
export function lastToken(email: string): string {
  const text = outbox.findLast((m) => m.to === email)?.text ?? "";
  const token = /(?:token=|\/invite\/)([\w-]+)/.exec(text)?.[1];
  if (!token) throw new Error(`No link was sent to ${email}`);
  return token;
}
