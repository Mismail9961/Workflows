import { randomUUID } from "node:crypto";
import type postgres from "postgres";

export type Tenant = { userId: string; workspaceId: string; workflowId: string; versionId: string; email: string };

/** One workspace with a row in every workspace-owned table. Run with the owner connection. */
export async function createTenant(sql: postgres.Sql, label: string): Promise<Tenant> {
  const id = () => randomUUID();
  const [userId, ws, member, session, workflow, version, connection, secret, event, run, step] =
    Array.from({ length: 11 }, id) as [string, string, string, string, string, string, string, string, string, string, string];
  const email = `${label}-${userId}@example.com`;
  const graph = sql.json({ schemaVersion: "1.0", nodes: [], edges: [] });
  const [pool] = await sql`select id from managed_worker_pools limit 1`;
  const rows: [string, Record<string, unknown>][] = [
    ["users", { id: userId, email, name: label, password_hash: "not-a-real-hash" }],
    ["workspaces", { id: ws, name: label, slug: ws }],
    ["workspace_members", { id: member, workspace_id: ws, user_id: userId }],
    ["member_role_assignments", { workspace_id: ws, member_id: member, role_key: "owner" }],
    ["workspace_invitations", { workspace_id: ws, email: "new@example.com", role_key: "viewer", token_hash: id(), expires_at: new Date(Date.now() + 86_400_000) }],
    ["workflows", { id: workflow, workspace_id: ws, name: label }],
    ["workflow_drafts", { workflow_id: workflow, workspace_id: ws, graph }],
    ["workflow_versions", { id: version, workspace_id: ws, workflow_id: workflow, version: 1, schema_version: "1.0", graph }],
    ["prompt_sessions", { id: session, workspace_id: ws, workflow_id: workflow }],
    ["prompt_messages", { workspace_id: ws, session_id: session, role: "user", content: "hello" }],
    ["requirement_checklists", { workspace_id: ws, session_id: session }],
    ["ai_model_preferences", { workspace_id: ws }],
    ["ai_usage_ledger", { workspace_id: ws, provider: "anthropic", model: "test", input_tokens: 1, output_tokens: 1, cost_micros: 1, price_version: 1 }],
    ["workspace_connections", { id: connection, workspace_id: ws, connector_key: "slack", name: label }],
    ["secret_values", { id: secret, workspace_id: ws, ciphertext: Buffer.from("x"), iv: Buffer.alloc(12), auth_tag: Buffer.alloc(16) }],
    ["secret_references", { workspace_id: ws, connection_id: connection, secret_value_id: secret, kind: "access_token" }],
    ["oauth_states", { workspace_id: ws, state_hash: id(), connector_key: "slack", user_id: userId, expires_at: new Date() }],
    ["webhook_endpoints", { workspace_id: ws, workflow_id: workflow, version_id: version, node_id: "step-1", path_token_hash: `hook-${ws}` }],
    ["schedules", { workspace_id: ws, workflow_id: workflow, version_id: version, node_id: "step-1", cron: "0 8 * * *", next_run_at: new Date() }],
    ["incoming_events", { id: event, workspace_id: ws, workflow_id: workflow, source: "manual" }],
    ["event_deduplication_keys", { workspace_id: ws, workflow_id: workflow, dedup_key: "k" }],
    ["execution_runs", { id: run, workspace_id: ws, workflow_id: workflow, version_id: version, event_id: event, mode: "mock", trigger_source: "manual" }],
    ["execution_steps", { id: step, workspace_id: ws, run_id: run, node_id: "step-1", node_type: "trigger.manual", idempotency_key: "k" }],
    ["execution_logs", { workspace_id: ws, run_id: run, step_id: step, level: "info", message: "ok" }],
    ["approval_requests", { workspace_id: ws, run_id: run, node_id: "step-1", expires_at: new Date() }],
    ["jobs", { workspace_id: ws, run_id: run }],
    ["workspace_execution_policies", { workspace_id: ws }],
    ["workflow_resource_profiles", { workspace_id: ws, version_id: version, max_seconds: 60, memory_mb: 128, max_cost_micros: 100 }],
    ["execution_placements", { workspace_id: ws, run_id: run, pool_id: pool!.id }],
    ["usage_events", { workspace_id: ws, kind: "run", quantity: 1, cost_micros: 1, price_version: 1 }],
    ["workspace_budgets", { workspace_id: ws, monthly_limit_micros: 1_000_000_000 }],
    ["automation_budgets", { workspace_id: ws, workflow_id: workflow, monthly_limit_micros: 1_000_000_000 }],
    ["credit_ledger", { workspace_id: ws, amount_micros: 100, reason: "top_up" }],
    ["resource_reservations", { workspace_id: ws, run_id: run, reserved_micros: 1, expires_at: new Date() }],
    ["notifications", { workspace_id: ws, kind: "test", title: "t", body: "b" }],
    ["notification_preferences", { workspace_id: ws, user_id: userId, kind: "failed", in_app: true, email: true }],
    ["fix_suggestions", { workspace_id: ws, run_id: run, node_id: "step-1", explanation: "x" }],
    ["audit_logs", { workspace_id: ws, action: "test", target_type: "workflow" }],
    ["data_retention_policies", { workspace_id: ws }],
  ];
  for (const [table, row] of rows) await sql`insert into ${sql(table)} ${sql(row as never)}`;
  return { userId, workspaceId: ws, workflowId: workflow, versionId: version, email };
}
