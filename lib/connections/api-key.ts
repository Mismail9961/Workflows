import { z } from "zod";
import { safeFetch } from "@/lib/net/safe-fetch";
import { StepError } from "@/lib/workflow/node";
import { ConnectionError, type KeySettings } from "./types";

const NOT_A_KEY_HEADER = /^(host|content-length|content-type|transfer-encoding|connection|upgrade|te|trailer|expect|cookie)$/i;

export const keySchema = z.object({
  name: z.string().trim().min(1, "Give it a name.").max(80, "Use at most 80 characters."),
  url: z.string().trim().max(2000).refine((v) => URL.canParse(v) && new URL(v).protocol === "https:" && !new URL(v).username && !new URL(v).search,
    "Enter an address that starts with https:// and has no ? in it."),
  key: z.string().trim().min(1, "Paste your key.").max(4000, "That key is too long.").regex(/^[\x20-\x7e]+$/, "That key has characters that cannot be sent."),
  /** Empty means the usual "Authorization: Bearer". */
  header: z.string().trim().max(100).default("").refine((v) => !v || /^[\w-]+$/.test(v), "Use letters, numbers and dashes.")
    .refine((v) => !NOT_A_KEY_HEADER.test(v), "A key cannot go in that header."),
}).transform(({ name, url, key, header }) => ({
  name, key, settings: { url, host: new URL(url).host.replace(/:\d+$/, ""), header: header || "Authorization", prefix: header ? "" : "Bearer " } satisfies KeySettings,
}));

/** Asks the address with the key. Many services have no page to test with, so only a refusal counts as failed. */
export async function checkKey({ url, host, header, prefix }: KeySettings, key: string, fetch: typeof safeFetch = safeFetch): Promise<void> {
  const reply = await fetch({ method: "GET", url, headers: { [header]: prefix + key } }, { allowedHosts: [host], timeoutMs: 10_000 }).catch((error: unknown) => {
    throw error instanceof StepError ? new ConnectionError(error.message) : error;
  });
  if (reply.status === 401 || reply.status === 403) throw new ConnectionError("The service refused this key. Check it and try again.", true);
  if (reply.status >= 500) throw new ConnectionError(`The service answered with an error (${reply.status}). Try again later.`);
}
