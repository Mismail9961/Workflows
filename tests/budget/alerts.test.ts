import { beforeEach, describe, expect, it } from "vitest";
import { admin } from "../accounts/helpers";
import { build, drain, http, start, t, worker } from "../runs/helpers";
import { listAlerts, listPreferences, markRead, savePreference } from "@/lib/alerts/store";
import { loadMember, type Member } from "@/lib/auth/member";
import { createAutomation } from "@/lib/automations/store";
import { publish } from "@/lib/publishing/publish";
import { runNow } from "@/lib/publishing/store";
import { sendAlerts } from "@/worker/emails";

const calls = () => build(["trigger.manual", {}], [...http("POST").slice(0, 2), "step-1"] as never);
async function failLive() {
  t.reply = () => ({ status: 400, body: "no" });
  const id = await createAutomation(t.a, "Orders", { ...calls(), name: "Orders" });
  await publish(t.a, id, 1);
  await runNow(t.a, id); await drain();
  return id;
}
async function teammate(role: string): Promise<Member> {
  const [u] = await admin`insert into users (email, name, password_hash) values (${`${role}-${Math.random()}@example.com`}, ${role}, 'x') returning id`;
  const [m] = await admin`insert into workspace_members (workspace_id, user_id) values (${t.a.workspaceId}, ${u!.id}) returning id`;
  await admin`insert into member_role_assignments (workspace_id, member_id, role_key) values (${t.a.workspaceId}, ${m!.id}, ${role})`;
  return (await loadMember(u!.id, t.a.workspaceId))!;
}
beforeEach(() => admin`delete from notifications`);

describe("in-app alerts", () => {
  it("tells about a failed live run once an hour, but not about tests", async () => {
    const id = await failLive();
    expect(await listAlerts(t.a)).toMatchObject([{ title: "Orders failed", unread: true, status: "danger", href: expect.stringMatching(/^\/runs\//) }]);
    await runNow(t.a, id); await drain();
    expect(await listAlerts(t.a)).toHaveLength(1);
    await start(calls()); await drain();
    expect(await listAlerts(t.a)).toHaveLength(1);
  });
  it("asks the people who can approve", async () => {
    const [viewer, operator] = [await teammate("viewer"), await teammate("operator")];
    await start(build(["trigger.manual", {}], ["approval", { message: "Send it?", expiresInHours: 24 }, "step-1"])); await drain();
    expect(await listAlerts(operator)).toMatchObject([{ title: "Test needs your approval", text: "Send it?", href: expect.stringMatching(/^\/approvals\//) }]);
    expect(await listAlerts(viewer)).toHaveLength(0);
    expect((await listPreferences(viewer))).toHaveLength(0);
    expect((await listPreferences(operator)).map((p) => p.kind)).toEqual(["failed", "approval"]);
  });
  it("are read by each person on their own, and never seen by others", async () => {
    const operator = await teammate("operator");
    await failLive();
    const [mine] = await listAlerts(t.a);
    await markRead(operator, mine!.id);
    expect(await listAlerts(t.a, { unreadOnly: true })).toHaveLength(1);
    await markRead(t.a);
    expect(await listAlerts(t.a, { unreadOnly: true })).toHaveLength(0);
    expect(await listAlerts(operator, { unreadOnly: true })).toHaveLength(1);
    expect(await listAlerts(t.b)).toHaveLength(0);
  });
});

describe("emails", () => {
  it("follow what the person chose", async () => {
    await savePreference(t.a, { kind: "failed", inApp: false, email: true });
    await failLive();
    expect(await listAlerts(t.a)).toHaveLength(0);
    const sent: string[] = [];
    const send = async (to: string, title: string) => { sent.push(`${to}: ${title}`); };
    await Promise.all([sendAlerts(worker, send), sendAlerts(worker, send)]);
    await sendAlerts(worker, send);
    expect(sent.filter((s) => s.endsWith("Orders failed")).length).toBeGreaterThanOrEqual(1);
    expect(new Set(sent).size).toBe(sent.length);
    await admin`delete from notifications`;
    await savePreference(t.a, { kind: "failed", inApp: true, email: false });
    await failLive();
    expect((await admin`select email_status from notifications where user_id = ${t.a.userId}`).map((r) => r.email_status)).toEqual(["none"]);
  });
  it("are tried three times", async () => {
    await admin`insert into notifications (workspace_id, user_id, kind, title, body, link, email_status) values (${t.a.workspaceId}, ${t.a.userId}, 'failed', 'x', 'y', '/runs', 'pending')`;
    const broken = () => Promise.reject(new Error("down"));
    const state = async () => (await admin`select email_status, email_tries from notifications`)[0];
    await sendAlerts(worker, broken); await sendAlerts(worker, broken);
    expect(await state()).toMatchObject({ email_status: "pending", email_tries: 1 }); // the second try waits a minute
    for (let i = 0; i < 2; i++) {
      await admin`update notifications set created_at = created_at - interval '5 minutes'`;
      await sendAlerts(worker, broken);
    }
    expect(await state()).toMatchObject({ email_status: "failed", email_tries: 3 });
  });
});
