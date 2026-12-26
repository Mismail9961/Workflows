"use server";

import { redirect } from "next/navigation";
import { withPermission } from "@/lib/auth/action";
import { PermissionError } from "@/lib/auth/member";
import { idSchema, type FormResult } from "@/lib/auth/schemas";
import { requirePermission } from "@/lib/auth/session";
import { archiveAutomation, createAutomation, getAutomation, saveDraft, type Draft } from "@/lib/automations/store";
import { listConnections } from "@/lib/connections/store";
import type { Connection } from "@/lib/connections/types";
import type { SaveResult } from "@/lib/workflow/autosave";
import { graphSchema } from "@/lib/workflow/graph";

const GONE = { error: "This automation was deleted." };

export async function newAutomation(): Promise<FormResult> {
  let id = "";
  const result = await withPermission("workflow.create", async (member) => {
    id = await createAutomation(member, "Untitled automation");
    return {};
  });
  if (result.error) return result;
  redirect(`/editor/${id}`);
}

export async function loadDraft(id: string): Promise<(Draft & { connections: Connection[] }) | null> {
  const member = await requirePermission("workflow.edit");
  if (!idSchema.safeParse(id).success) return null;
  const [found, connections] = await Promise.all([getAutomation(member, id), listConnections(member)]);
  return found && { ...found.draft, connections };
}

/** Called by autosave, so it does not refresh the page the way other actions do. */
export async function saveAutomation(id: string, revision: number, graph: unknown): Promise<SaveResult> {
  try {
    const member = await requirePermission("workflow.edit");
    const parsed = graphSchema.safeParse(graph);
    if (!idSchema.safeParse(id).success || !Number.isInteger(revision) || !parsed.success) return { error: "This cannot be saved." };
    return await saveDraft(member, id, revision, parsed.data);
  } catch (error) {
    if (error instanceof PermissionError) return { error: error.message };
    throw error;
  }
}

export async function renameAutomation(id: string, data: FormData): Promise<FormResult> {
  return withPermission("workflow.edit", async (member) => {
    const found = idSchema.safeParse(id).success ? await getAutomation(member, id) : null;
    if (!found) return GONE;
    const graph = graphSchema.safeParse({ ...found.draft.graph, name: data.get("name") });
    if (!graph.success) return { errors: { name: "Enter a name of up to 120 characters." } };
    const saved = await saveDraft(member, id, found.draft.revision, graph.data);
    return "revision" in saved ? { notice: "Name saved" } : { error: "Someone just changed this automation. Try again." };
  });
}

export async function deleteAutomation(id: string): Promise<FormResult> {
  const result = await withPermission("workflow.delete", async (member) =>
    idSchema.safeParse(id).success && (await archiveAutomation(member, id)) ? {} : GONE);
  if (result.error) return result;
  redirect("/automations");
}
