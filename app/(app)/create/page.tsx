import type { Metadata } from "next";
import { NewAutomationButton } from "@/components/automations/new-button";
import { Builder } from "@/components/builder/builder";
import { PageShell } from "@/components/layout/page-shell";
import { idSchema } from "@/lib/auth/schemas";
import { requirePageAccess } from "@/lib/auth/session";
import { getChat, listChats } from "@/lib/builder/store";

export const metadata: Metadata = { title: "Create automation" };

export default async function CreatePage({ searchParams }: { searchParams: Promise<{ chat?: string | string[]; goal?: string | string[] }> }) {
  const member = await requirePageAccess("workflow.create");
  const { chat: chatId, goal } = await searchParams;
  const id = idSchema.safeParse(chatId).data;
  const [chat, recent] = await Promise.all([id ? getChat(member, id) : null, listChats(member)]);
  return (
    <PageShell title="Create automation" description="Answer a few questions. We will show you the plan before building anything." action={<NewAutomationButton />}>
      <Builder key={chat?.id ?? "new"} initial={chat} recent={recent} goal={typeof goal === "string" ? goal.slice(0, 1000) : ""} />
    </PageShell>
  );
}
