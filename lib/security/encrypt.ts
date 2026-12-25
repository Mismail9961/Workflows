import { createCipheriv, createDecipheriv, randomBytes } from "node:crypto";
import { requireEnv } from "@/lib/env";

export type Sealed = { ciphertext: Buffer; iv: Buffer; authTag: Buffer };

/** TODO: to change the key, keep the old one under its number and choose by `key_version`. */
export const KEY_VERSION = 1;

function key(): Buffer {
  const bytes = Buffer.from(requireEnv("SECRETS_KEY"), "base64");
  if (bytes.length !== 32) throw new Error("SECRETS_KEY must be 32 bytes in base64. Make one with: openssl rand -base64 32");
  return bytes;
}

/** AES-256-GCM. `owner` says whose secret it is: a value copied to another row or workspace cannot be opened. */
export function encrypt(text: string, owner: string): Sealed {
  const iv = randomBytes(12);
  const cipher = createCipheriv("aes-256-gcm", key(), iv).setAAD(Buffer.from(owner));
  return { ciphertext: Buffer.concat([cipher.update(text, "utf8"), cipher.final()]), iv, authTag: cipher.getAuthTag() };
}

export function decrypt({ ciphertext, iv, authTag }: Sealed, owner: string): string {
  const decipher = createDecipheriv("aes-256-gcm", key(), iv, { authTagLength: 16 }).setAAD(Buffer.from(owner)).setAuthTag(authTag);
  return Buffer.concat([decipher.update(ciphertext), decipher.final()]).toString("utf8");
}
