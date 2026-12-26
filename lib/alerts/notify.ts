import type { Tx } from "@/lib/orchestrator/types";
import { ALERTS, type AlertKind } from "./kinds";

export type Alert = {
  ws: string; kind: AlertKind; title: string; /** Already redacted. */ body: string; link: string;
  /** What it is about. */ subject: string; /** Say nothing if the same was said about it this recently. */ quietMinutes?: number;
};

/** Tells everyone who can act on it, in the way each of them chose. Emails are sent later by the worker. */
export async function notify(tx: Tx, { ws, kind, title, body, link, subject, quietMinutes = 0 }: Alert) {
  await tx`insert into notifications (workspace_id, user_id, kind, title, body, link, subject, in_app, email_status)
    select m.workspace_id, m.user_id, ${kind}, ${title.slice(0, 200)}, ${body.slice(0, 1000)}, ${link}, ${subject}, coalesce(p.in_app, true), case when coalesce(p.email, true) then 'pending' else 'none' end
    from workspace_members m left join notification_preferences p on p.workspace_id = m.workspace_id and p.user_id = m.user_id and p.kind = ${kind}
    where m.workspace_id = ${ws} and (coalesce(p.in_app, true) or coalesce(p.email, true))
      and exists (select 1 from member_role_assignments a join role_permissions r on r.role_key = a.role_key and r.permission = ${ALERTS[kind].audience}
        where a.workspace_id = m.workspace_id and a.member_id = m.id)
      and not exists (select 1 from notifications n where n.workspace_id = m.workspace_id and n.user_id = m.user_id and n.kind = ${kind} and n.subject = ${subject}
        and n.created_at > now() - make_interval(mins => ${quietMinutes}))`;
}
