import { hashToken } from "@/lib/auth/tokens";
import { db } from "@/lib/db/sql";
import { storable } from "@/lib/security/redact";
import type { Data } from "@/lib/workflow/node";

export const MAX_BYTES = 256 * 1024;
type Answer = { status: number; body: Record<string, unknown> };
const refuse = (status: number, error: string): Answer => ({ status, body: { error } });

/** Names under which well-known services send an id that stays the same when they send something again. */
const ID_HEADERS = ["idempotency-key", "webhook-id", "x-github-delivery", "x-shopify-webhook-id"];

/** Stops reading as soon as it is too large, whatever the sender claims. */
async function readBody(request: Request): Promise<string | null> {
  const chunks: Uint8Array[] = [];
  let size = 0;
  for await (const chunk of (request.body ?? []) as unknown as AsyncIterable<Uint8Array>) {
    size += chunk.length;
    if (size > MAX_BYTES) return null;
    chunks.push(chunk);
  }
  return Buffer.concat(chunks).toString("utf8");
}

function parse(text: string, type: string): Data | null {
  if (type.includes("application/x-www-form-urlencoded")) return Object.fromEntries(new URLSearchParams(text));
  if (!text.trim()) return {};
  try {
    const value: unknown = JSON.parse(text);
    if (Array.isArray(value)) return { items: value };
    return typeof value === "object" && value !== null ? (value as Data) : null;
  } catch {
    return null;
  }
}

/** Stores what another app sent. The secret address is the only proof needed; the worker starts the run a moment later. */
export async function acceptWebhook(token: string, request: Request): Promise<Answer> {
  const text = /^[\w-]{43}$/.test(token) ? await readBody(request) : "";
  if (text === null) return refuse(413, "Send at most 256 KB.");
  const data = parse(text, request.headers.get("content-type") ?? "");
  if (!data) return refuse(400, "Send a JSON object.");
  const key = ID_HEADERS.map((name) => request.headers.get(name)).find(Boolean)?.slice(0, 200) ?? null;
  const sql = db();
  const [row] = await sql`select receive_webhook(${hashToken(token)}, ${sql.json(storable(data) as never)}, ${key}) as result`;
  if (row!.result === "unknown") return refuse(404, "Not found");
  if (row!.result === "busy") return refuse(429, "Too many events are waiting. Try again later.");
  return { status: 202, body: { received: true } };
}
