import type { Status } from "@/components/ui/badge";
import type { Member } from "@/lib/auth/member";
import { dbAs } from "@/lib/db/sql";
import { timeAgo } from "@/lib/format";
import { ALERT_KINDS, ALERTS, type AlertKind } from "./kinds";

export type AlertRow = { id: string; status: Status; title: string; text: string; when: string; unread: boolean; href: string };
export type Preference = { kind: AlertKind; label: string; inApp: boolean; email: boolean };

export async function listAlerts(member: Member, { unreadOnly = false, limit = 50 } = {}): Promise<AlertRow[]> {
  const rows = await dbAs(member, (tx) => tx`select id, kind, title, body, link, read_at, created_at from notifications
    where workspace_id = ${member.workspaceId} and user_id = ${member.userId} and in_app ${unreadOnly ? tx`and read_at is null` : tx``} order by created_at desc limit ${limit}`);
  return rows.map((r) => ({ id: r.id, status: ALERTS[r.kind as AlertKind]?.status ?? "neutral", title: r.title, text: r.body, when: timeAgo(r.created_at), unread: !r.read_at, href: r.link ?? "/notifications" }));
}

/** One alert, or all of them. */
export const markRead = (member: Member, id?: string) => dbAs(member, (tx) => tx`update notifications set read_at = now()
  where workspace_id = ${member.workspaceId} and user_id = ${member.userId} and read_at is null ${id ? tx`and id = ${id}` : tx``}`);

/** Only the kinds this person can get with their role. */
export async function listPreferences(member: Member): Promise<Preference[]> {
  const rows = await dbAs(member, (tx) => tx`select kind, in_app, email from notification_preferences where workspace_id = ${member.workspaceId} and user_id = ${member.userId}`);
  return ALERT_KINDS.filter((k) => member.permissions.includes(ALERTS[k].audience)).map((kind) => {
    const saved = rows.find((r) => r.kind === kind);
    return { kind, label: ALERTS[kind].label, inApp: saved?.in_app ?? true, email: saved?.email ?? true };
  });
}

export const savePreference = (member: Member, { kind, inApp, email }: Omit<Preference, "label">) => dbAs(member, (tx) => tx`
  insert into notification_preferences (workspace_id, user_id, kind, in_app, email) values (${member.workspaceId}, ${member.userId}, ${kind}, ${inApp}, ${email})
  on conflict (workspace_id, user_id, kind) do update set in_app = excluded.in_app, email = excluded.email`);
