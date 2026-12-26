import type postgres from "postgres";
import { withContext } from "@/lib/db/client";
import { sendAlert } from "@/lib/email/messages";

const TRIES = 3;

/** Sends the emails that alerts are waiting for. Several workers can do this at once. */
export async function sendAlerts(sql: postgres.Sql, send: typeof sendAlert = sendAlert): Promise<void> {
  const waiting = await sql`select id, workspace_id from notifications where email_status = 'pending' and created_at + email_tries * interval '1 minute' <= now() order by created_at limit 20`;
  for (const { id, workspace_id: ws } of waiting) {
    await withContext(sql, { workspaceId: ws }, async (tx) => {
      const [alert] = await tx`select n.title, n.body, n.link, u.email from notifications n join users u on u.id = n.user_id
        where n.workspace_id = ${ws} and n.id = ${id} and n.email_status = 'pending' for update of n skip locked`;
      if (!alert) return;
      const sent = await send(alert.email, alert.title, alert.body, alert.link).then(() => true, (error: unknown) => {
        console.error("Could not send an alert by email:", error instanceof Error ? error.message : error);
        return false;
      });
      await tx`update notifications set email_tries = email_tries + 1, email_status = case when ${sent} then 'sent' when email_tries + 1 >= ${TRIES} then 'failed' else 'pending' end
        where workspace_id = ${ws} and id = ${id}`;
    });
  }
}
