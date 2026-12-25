import type { Member } from "@/lib/auth/member";
import { dbAs } from "@/lib/db/sql";
import type { Tx } from "@/lib/orchestrator/types";
import { audit } from "@/lib/team/audit";
import type { Graph } from "@/lib/workflow/graph";
import { StepError, type Connector } from "@/lib/workflow/node";
import { findNode } from "@/lib/workflow/registry";
import { nameOf } from "@/lib/workflow/validate";
import { findApp } from "./catalog";
import { isOAuthProvider, revokeAtProvider, http, type Http } from "./providers";
import { readSecrets, removeSecrets, saveKey, saveTokens } from "./secrets";
import type { Account, Connection, KeySettings, OAuthProvider, Tokens } from "./types";

type Row = { id: string; connector_key: string; name: string; account_label: string | null; status: string; last_tested_at: Date | null };
const toConnection = (r: Row): Connection => ({
  id: r.id, connector: r.connector_key as Connector, name: r.name, account: r.account_label, status: r.status as Connection["status"], lastTestedAt: r.last_tested_at,
});

export async function listConnections(member: Member): Promise<Connection[]> {
  const rows = await dbAs(member, (tx) => tx<Row[]>`select id, connector_key, name, account_label, status, last_tested_at from workspace_connections
    where workspace_id = ${member.workspaceId} and status <> 'revoked' order by created_at, id`);
  return rows.map(toConnection);
}

export type ConnectionDetails = Connection & { settings: Partial<KeySettings>; usedBy: { id: string; name: string }[] };

/** Null when it does not exist, was removed or belongs to another workspace. */
export async function getConnection(member: Member, id: string): Promise<ConnectionDetails | null> {
  return dbAs(member, async (tx) => {
    const [r] = await tx`select id, connector_key, name, account_label, status, last_tested_at, settings from workspace_connections
      where workspace_id = ${member.workspaceId} and id = ${id} and status <> 'revoked'`;
    if (!r) return null;
    const uses = tx.json({ nodes: [{ config: { connectionId: id } }] });
    const usedBy = await tx`select w.id, w.name from workflows w
      join workflow_drafts d on d.workspace_id = w.workspace_id and d.workflow_id = w.id
      left join workflow_versions v on v.workspace_id = w.workspace_id and v.id = w.active_version_id
      where w.workspace_id = ${member.workspaceId} and w.status <> 'archived' and (d.graph @> ${uses} or v.graph @> ${uses}) order by w.name`;
    return { ...toConnection(r as unknown as Row), settings: r.settings, usedBy: usedBy.map((u) => ({ id: u.id, name: u.name })) };
  });
}

/** Saves a sign-in. The same account is updated instead of added twice. False when `reconnecting` is another account or gone. */
export async function saveSignIn(member: Member, provider: OAuthProvider, account: Account, tokens: Tokens, reconnecting: string | null): Promise<string | false> {
  const ws = member.workspaceId;
  return dbAs(member, async (tx) => {
    if (reconnecting) {
      const [old] = await tx`select external_id from workspace_connections where workspace_id = ${ws} and id = ${reconnecting} and status <> 'revoked' for update`;
      if (!old || old.external_id !== account.externalId) return false;
    }
    const [row] = await tx`insert into workspace_connections (workspace_id, connector_key, name, account_label, external_id, created_by, last_tested_at)
      values (${ws}, ${provider}, ${findApp(provider)!.name}, ${account.label}, ${account.externalId}, ${member.userId}, now())
      on conflict (workspace_id, connector_key, external_id) where status <> 'revoked'
      do update set status = 'connected', account_label = excluded.account_label, last_tested_at = now() returning id`;
    await saveTokens(tx, ws, row!.id, tokens);
    await audit(tx, member, "connection.connected", "connection", row!.id, `Connected ${findApp(provider)!.name}: ${account.label}`);
    return row!.id as string;
  });
}

/** With an `id`, replaces the key and settings of that connection. False when it is gone. */
export async function saveKeyConnection(member: Member, { name, key, settings, id }: { name: string; key: string; settings: KeySettings; id?: string }): Promise<string | false> {
  const ws = member.workspaceId;
  return dbAs(member, async (tx) => {
    const [row] = id
      ? await tx`update workspace_connections set name = ${name}, account_label = ${settings.host}, settings = ${tx.json(settings)}, status = 'connected', last_tested_at = now()
          where workspace_id = ${ws} and id = ${id} and connector_key = 'http' and status <> 'revoked' returning id`
      : await tx`insert into workspace_connections (workspace_id, connector_key, name, account_label, settings, created_by, last_tested_at)
          values (${ws}, 'http', ${name}, ${settings.host}, ${tx.json(settings)}, ${member.userId}, now()) returning id`;
    if (!row) return false;
    await saveKey(tx, ws, row.id, key);
    await audit(tx, member, "connection.connected", "connection", row.id, `${id ? "Updated the key for" : "Connected"} ${name} (${settings.host})`);
    return row.id as string;
  });
}

export const markTested = (member: Member, id: string) => dbAs(member, (tx: Tx) =>
  tx`update workspace_connections set last_tested_at = now() where workspace_id = ${member.workspaceId} and id = ${id}`);

/**
 * Deletes the stored login first, so it is gone here even if the provider cannot be reached.
 * `told` is false when the provider did not confirm. Null when there was nothing to remove.
 */
export async function revokeConnection(member: Member, id: string, send: Http = http): Promise<{ told: boolean; connector: Connector } | null> {
  const ws = member.workspaceId;
  const removed = await dbAs(member, async (tx) => {
    const [row] = await tx`update workspace_connections set status = 'revoked' where workspace_id = ${ws} and id = ${id} and status <> 'revoked'
      returning connector_key, name, account_label`;
    if (!row) return null;
    const secrets = await readSecrets(tx, ws, id).catch(() => ({}) as Awaited<ReturnType<typeof readSecrets>>); // removing must work even if the key changed
    await removeSecrets(tx, ws, id);
    await audit(tx, member, "connection.revoked", "connection", id, `Removed ${row.name}: ${row.account_label}`);
    return { connector: row.connector_key as Connector, token: row.connector_key === "google" ? (secrets.refresh_token ?? secrets.access_token)?.value : secrets.access_token?.value };
  });
  if (!removed) return null;
  const { connector, token } = removed;
  if (!isOAuthProvider(connector)) return { told: true, connector };
  try {
    return { told: !!token && (await revokeAtProvider(connector, token, send)), connector };
  } catch (error) {
    if (error instanceof StepError) return { told: false, connector };
    throw error;
  }
}

/** Checked before a live test, so it does not stop halfway because an account is missing. */
export async function connectionProblem(member: Member, graph: Graph): Promise<string | null> {
  const usable = await listConnections(member);
  for (const node of graph.nodes) {
    const id = node.config.connectionId;
    const connector = findNode(node.type, node.typeVersion)?.connector;
    if (!connector || typeof id !== "string" || !id) continue;
    const found = usable.find((c) => c.id === id && c.connector === connector);
    if (!found) return `“${nameOf(node)}” uses an account that was removed. Choose another one.`;
    if (found.status !== "connected") return `“${nameOf(node)}” uses an account that needs reconnecting. Open Connections to fix it.`;
  }
  return null;
}
