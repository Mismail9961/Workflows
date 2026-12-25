import { checkAllowance, recordUsage } from "@/lib/ai/usage";
import { AiError, type AiMessage, type AiProvider, type Usage } from "@/lib/ai/types";
import type { Member } from "@/lib/auth/member";
import { createAutomation, getAutomation } from "@/lib/automations/store";
import { dbAs } from "@/lib/db/sql";
import { timeAgo } from "@/lib/format";
import { redactText } from "@/lib/security/redact";
import { askNext, buildGraph, writePlan, type Talk } from "./ask";
import type { ChecklistItem, Plan } from "./schemas";

const MAX_MESSAGES = 80;
export const MAX_LENGTH = 4000;

export type ChatView = {
  id: string; messages: AiMessage[]; checklist: ChecklistItem[]; plan: Plan | null;
  /** Every required answer is there. */ ready: boolean; /** The last message has no answer yet. */ unanswered: boolean;
};
export type ChatSummary = { id: string; text: string; when: string };
type Session = ChatView & { timezone: string; workflowId: string | null };

const isReady = (items: ChecklistItem[]) => items.length > 0 && items.every((i) => i.kind !== "required" || i.answer);
const toView = ({ id, messages, checklist, plan, ready, unanswered }: Session): ChatView => ({ id, messages, checklist, plan, ready, unanswered });

/** A conversation belongs to the person who started it; teammates only see the finished automation. */
async function load(member: Member, id: string): Promise<Session | null> {
  const ws = member.workspaceId;
  return dbAs(member, async (tx) => {
    const [s] = await tx`select s.id, s.plan, s.workflow_id, c.items from prompt_sessions s
      left join requirement_checklists c on c.workspace_id = s.workspace_id and c.session_id = s.id
      where s.workspace_id = ${ws} and s.id = ${id} and s.created_by = ${member.userId}`;
    if (!s) return null;
    const rows = await tx`select role, content from prompt_messages where workspace_id = ${ws} and session_id = ${id} order by created_at`;
    const messages = rows.map((m) => ({ role: m.role, content: m.content }) as AiMessage);
    const stored = s.items as { timezone?: string; list?: ChecklistItem[] } | null;
    const checklist = stored?.list ?? [];
    return { id, messages, checklist, plan: s.plan, workflowId: s.workflow_id, timezone: stored?.timezone ?? "UTC", ready: isReady(checklist), unanswered: messages.at(-1)?.role === "user" };
  });
}

export async function getChat(member: Member, id: string): Promise<ChatView | null> {
  const session = await load(member, id);
  return session && !session.workflowId ? toView(session) : null;
}

export async function listChats(member: Member): Promise<ChatSummary[]> {
  const rows = await dbAs(member, (tx) => tx`select s.id, s.updated_at, (select content from prompt_messages m
      where m.workspace_id = s.workspace_id and m.session_id = s.id order by m.created_at limit 1) as text
    from prompt_sessions s where s.workspace_id = ${member.workspaceId} and s.created_by = ${member.userId} and s.status in ('collecting', 'planning')
    order by s.updated_at desc limit 3`);
  return rows.map((r) => ({ id: r.id, text: r.text ?? "", when: timeAgo(r.updated_at) }));
}

export async function startChat(member: Member, timezone: string): Promise<string> {
  return dbAs(member, async (tx) => {
    const [s] = await tx`insert into prompt_sessions (workspace_id, created_by) values (${member.workspaceId}, ${member.userId}) returning id`;
    await tx`insert into requirement_checklists (workspace_id, session_id, items) values (${member.workspaceId}, ${s!.id}, ${tx.json({ timezone, list: [] })})`;
    return s!.id;
  });
}

/** Lets one request at a time use the AI in a conversation. The time limit frees it if the server stops halfway. */
async function whileBusy<T>(member: Member, id: string, run: (session: Session, onUsage: (u: Usage) => Promise<void>) => Promise<T>): Promise<T> {
  const ws = member.workspaceId;
  const taken = await dbAs(member, async (tx) => {
    await checkAllowance(tx, ws);
    return tx`update prompt_sessions set busy_until = now() + interval '5 minutes'
      where workspace_id = ${ws} and id = ${id} and created_by = ${member.userId} and (busy_until is null or busy_until < now()) returning id`;
  });
  if (taken.length === 0) throw new AiError("busy", "The AI is still working on your last message. Wait a moment.");
  try {
    const session = await load(member, id);
    if (!session) throw new AiError("setup", "This conversation no longer exists.");
    return await run(session, (usage) => dbAs(member, (tx) => recordUsage(tx, ws, usage, { sessionId: id })));
  } finally {
    await dbAs(member, (tx) => tx`update prompt_sessions set busy_until = null, updated_at = now() where workspace_id = ${ws} and id = ${id}`);
  }
}

const say = (member: Member, id: string, role: AiMessage["role"], content: string) => dbAs(member, (tx) =>
  tx`insert into prompt_messages (workspace_id, session_id, role, content) values (${member.workspaceId}, ${id}, ${role}, ${redactText(content)})`);

/** Saves the message first, so it survives when the AI does not answer. Null answers the last message again. */
export const sendMessage = (member: Member, id: string, text: string | null, provider?: AiProvider): Promise<ChatView> => whileBusy(member, id, async (session, onUsage) => {
  if (session.workflowId) throw new AiError("setup", "This automation is already built. Start a new conversation.");
  if (session.messages.length >= MAX_MESSAGES) throw new AiError("setup", "This conversation is too long. Review the plan, or start a new one.");
  if (text) await say(member, id, "user", text);
  const talk: Talk = { ...session, messages: text ? [...session.messages, { role: "user", content: text }] : session.messages };
  if (talk.messages.at(-1)?.role !== "user") return toView(session);
  const turn = await askNext(talk, { onUsage, provider });
  await dbAs(member, async (tx) => {
    const ws = member.workspaceId;
    await tx`insert into prompt_messages (workspace_id, session_id, role, content) values (${ws}, ${id}, 'assistant', ${turn.reply})`;
    await tx`update requirement_checklists set items = ${tx.json({ timezone: session.timezone, list: turn.checklist })}, updated_at = now() where workspace_id = ${ws} and session_id = ${id}`;
    await tx`update prompt_sessions set plan = null, status = 'collecting' where workspace_id = ${ws} and id = ${id}`; // answers changed, so the plan is out of date
  });
  return toView((await load(member, id))!);
});

export const makePlan = (member: Member, id: string, correction: string | null, provider?: AiProvider): Promise<ChatView> => whileBusy(member, id, async (session, onUsage) => {
  if (!session.ready) throw new AiError("setup", "Answer the required questions first.");
  if (session.plan && !correction) return toView(session);
  const plan = await writePlan(session, session.plan && correction ? { plan: session.plan, correction } : null, { onUsage, provider });
  await dbAs(member, (tx) => tx`update prompt_sessions set plan = ${tx.json(plan)}, status = 'planning' where workspace_id = ${member.workspaceId} and id = ${id}`);
  return { ...toView(session), plan };
});

/** Creates the automation as a draft and returns its id. Doing it twice gives the same one. */
export const build = (member: Member, id: string, provider?: AiProvider): Promise<string> => whileBusy(member, id, async (session, onUsage) => {
  if (session.workflowId && (await getAutomation(member, session.workflowId))) return session.workflowId;
  if (!session.plan) throw new AiError("setup", "Review the plan first.");
  const graph = await buildGraph(session, session.plan, { onUsage, provider });
  const workflowId = await createAutomation(member, graph.name, graph);
  await dbAs(member, (tx) => tx`update prompt_sessions set workflow_id = ${workflowId}, status = 'generated' where workspace_id = ${member.workspaceId} and id = ${id}`);
  return workflowId;
});
