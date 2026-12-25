import { newToken } from "@/lib/auth/tokens";
import type { Tx } from "@/lib/orchestrator/types";
import { decrypt, encrypt, KEY_VERSION } from "@/lib/security/encrypt";
import type { Graph } from "@/lib/workflow/graph";
import { nextTime } from "@/lib/workflow/schedule";

type Target = { ws: string; workflowId: string };
const ownerOf = ({ ws, workflowId }: Target) => `${ws}:webhook:${workflowId}`;

/** Points the webhook or schedule at this version. Whatever started the version before is switched off. */
export async function setTriggers(tx: Tx, target: Target, versionId: string, graph: Graph, active: boolean) {
  const { ws, workflowId } = target;
  await stopTriggers(tx, target);
  const start = graph.nodes.find((n) => n.id === graph.trigger.nodeId)!;
  if (start.type === "trigger.webhook") {
    // The address stays the same from version to version, so other apps never need changing.
    const [kept] = await tx`update webhook_endpoints set version_id = ${versionId}, node_id = ${start.id}, active = ${active}
      where workspace_id = ${ws} and workflow_id = ${workflowId} returning id`;
    if (!kept) await createWebhook(tx, target, versionId, start.id, active);
  }
  if (start.type === "trigger.schedule") {
    const { cron, timezone } = start.config as { cron: string; timezone: string };
    const next = nextTime(cron, timezone);
    const row = { version_id: versionId, node_id: start.id, cron, timezone, next_run_at: next ?? new Date(), active: active && !!next };
    await tx`insert into schedules ${tx({ workspace_id: ws, workflow_id: workflowId, ...row })}
      on conflict (workspace_id, workflow_id) do update set ${tx(row)}`;
  }
}

export async function stopTriggers(tx: Tx, { ws, workflowId }: Target) {
  await tx`update webhook_endpoints set active = false where workspace_id = ${ws} and workflow_id = ${workflowId}`;
  await tx`update schedules set active = false where workspace_id = ${ws} and workflow_id = ${workflowId}`;
}

/** Only a hash is used to find the automation. The address itself is kept encrypted, so it can be shown again. */
async function createWebhook(tx: Tx, target: Target, versionId: string, nodeId: string, active: boolean) {
  const { token, hash } = newToken();
  const { ciphertext, iv, authTag } = encrypt(token, ownerOf(target));
  const [secret] = await tx`insert into secret_values (workspace_id, ciphertext, iv, auth_tag, key_version)
    values (${target.ws}, ${ciphertext}, ${iv}, ${authTag}, ${KEY_VERSION}) returning id`;
  await tx`insert into webhook_endpoints (workspace_id, workflow_id, version_id, node_id, path_token_hash, secret_value_id, active)
    values (${target.ws}, ${target.workflowId}, ${versionId}, ${nodeId}, ${hash}, ${secret!.id}, ${active})`;
}

/** For when the address got into the wrong hands. The old one stops working at once. */
export async function replaceWebhook(tx: Tx, target: Target): Promise<boolean> {
  const [old] = await tx`delete from webhook_endpoints where workspace_id = ${target.ws} and workflow_id = ${target.workflowId}
    returning version_id, node_id, active, secret_value_id`;
  if (!old) return false;
  await tx`delete from secret_values where workspace_id = ${target.ws} and id = ${old.secret_value_id}`;
  await createWebhook(tx, target, old.version_id, old.node_id, old.active);
  return true;
}

export async function webhookUrl(tx: Tx, target: Target): Promise<string | null> {
  const [row] = await tx`select v.ciphertext, v.iv, v.auth_tag from webhook_endpoints h
    join secret_values v on v.workspace_id = h.workspace_id and v.id = h.secret_value_id
    where h.workspace_id = ${target.ws} and h.workflow_id = ${target.workflowId}`;
  if (!row) return null;
  try {
    const token = decrypt({ ciphertext: row.ciphertext, iv: row.iv, authTag: row.auth_tag }, ownerOf(target));
    return new URL(`/api/hooks/${token}`, process.env.APP_URL).toString();
  } catch {
    return null; // SECRETS_KEY was changed. The address still works, and a new one can be made.
  }
}
