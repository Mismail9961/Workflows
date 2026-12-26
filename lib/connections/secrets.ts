import type { Tx } from "@/lib/orchestrator/types";
import { decrypt, encrypt, KEY_VERSION } from "@/lib/security/encrypt";
import type { Tokens } from "./types";

type Kind = "access_token" | "refresh_token" | "api_key";
export type Secret = { value: string; expiresAt: Date | null };

const ownerOf = (workspaceId: string, connectionId: string, kind: Kind) => `${workspaceId}:${connectionId}:${kind}`;

async function put(tx: Tx, ws: string, connectionId: string, kind: Kind, value: string, expiresAt: Date | null = null) {
  await remove(tx, ws, connectionId, kind);
  const { ciphertext, iv, authTag } = encrypt(value, ownerOf(ws, connectionId, kind));
  const [row] = await tx`insert into secret_values (workspace_id, ciphertext, iv, auth_tag, key_version)
    values (${ws}, ${ciphertext}, ${iv}, ${authTag}, ${KEY_VERSION}) returning id`;
  await tx`insert into secret_references (workspace_id, connection_id, secret_value_id, kind, expires_at)
    values (${ws}, ${connectionId}, ${row!.id}, ${kind}, ${expiresAt})`;
}

/** Deleting the encrypted value also deletes the reference to it. */
async function remove(tx: Tx, ws: string, connectionId: string, kind?: Kind) {
  await tx`delete from secret_values v using secret_references r
    where r.workspace_id = ${ws} and r.connection_id = ${connectionId} ${kind ? tx`and r.kind = ${kind}` : tx``}
      and v.workspace_id = r.workspace_id and v.id = r.secret_value_id`;
}

export const removeSecrets = (tx: Tx, ws: string, connectionId: string) => remove(tx, ws, connectionId);
export const saveKey = (tx: Tx, ws: string, connectionId: string, key: string) => put(tx, ws, connectionId, "api_key", key);

/** Without a new refresh token, the old one stays valid and is kept. */
export async function saveTokens(tx: Tx, ws: string, connectionId: string, { accessToken, refreshToken, expiresInSeconds }: Tokens) {
  await put(tx, ws, connectionId, "access_token", accessToken, expiresInSeconds ? new Date(Date.now() + expiresInSeconds * 1000) : null);
  if (refreshToken) await put(tx, ws, connectionId, "refresh_token", refreshToken);
}

export async function readSecrets(tx: Tx, ws: string, connectionId: string): Promise<Partial<Record<Kind, Secret>>> {
  const rows = await tx`select r.kind, r.expires_at, v.ciphertext, v.iv, v.auth_tag from secret_references r
    join secret_values v on v.workspace_id = r.workspace_id and v.id = r.secret_value_id
    where r.workspace_id = ${ws} and r.connection_id = ${connectionId}`;
  return Object.fromEntries(rows.map((r) => [r.kind, {
    value: decrypt({ ciphertext: r.ciphertext, iv: r.iv, authTag: r.auth_tag }, ownerOf(ws, connectionId, r.kind)), expiresAt: r.expires_at,
  }]));
}
