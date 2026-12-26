import type { Member } from "@/lib/auth/member";
import { dbAs } from "@/lib/db/sql";
import { audit } from "./audit";
import type { Retention } from "./retention-days";


export async function getRetention(member: Member): Promise<Retention> {
  const [row] = await dbAs(member, (tx) => tx`select run_data_days, run_history_days from data_retention_policies where workspace_id = ${member.workspaceId}`);
  return { data: row?.run_data_days ?? 7, history: row?.run_history_days ?? 30 };
}

/** The worker deletes what is older within the hour. */
export const setRetention = (member: Member, { data, history }: Retention) => dbAs(member, async (tx) => {
  await tx`insert into data_retention_policies (workspace_id, run_data_days, run_history_days) values (${member.workspaceId}, ${data}, ${history})
    on conflict (workspace_id) do update set run_data_days = excluded.run_data_days, run_history_days = excluded.run_history_days`;
  await audit(tx, member, "retention.changed", "workspace", member.workspaceId, `Keep run details ${data} days and runs ${history} days`);
});
