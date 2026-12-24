import type postgres from "postgres";
import { dbAs } from "@/lib/db/sql";
import type { Member } from "@/lib/auth/member";

export type AuditEntry = { id: string; who: string; what: string; when: Date };

/** Call inside the transaction that makes the change. Never put secrets in the summary. */
export async function audit(tx: postgres.TransactionSql, member: Member, action: string, targetType: string, targetId: string, summary: string) {
  await tx`insert into audit_logs (workspace_id, actor_id, action, target_type, target_id, details)
    values (${member.workspaceId}, ${member.userId}, ${action}, ${targetType}, ${targetId}, ${tx.json({ summary })})`;
}

export async function listAudit(member: Member): Promise<AuditEntry[]> {
  const rows = await dbAs(member, (tx) => tx`
    select a.id, coalesce(u.name, 'Former member') as who, coalesce(a.details->>'summary', a.action) as what, a.created_at
    from audit_logs a left join users u on u.id = a.actor_id
    where a.workspace_id = ${member.workspaceId} order by a.created_at desc limit 100`);
  return rows.map((r) => ({ id: r.id, who: r.who, what: r.what, when: r.created_at }));
}
