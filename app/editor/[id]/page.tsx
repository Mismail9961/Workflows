import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { EditorLoader } from "@/components/editor/editor-loader";
import { idSchema } from "@/lib/auth/schemas";
import { requirePageAccess } from "@/lib/auth/session";
import { getAutomation } from "@/lib/automations/store";

export const metadata: Metadata = { title: "Editor" };

export default async function EditorPage({ params }: { params: Promise<{ id: string }> }) {
  const member = await requirePageAccess("workflow.edit");
  const { id } = await params;
  const found = idSchema.safeParse(id).success ? await getAutomation(member, id) : null;
  if (!found) notFound();
  return <main><h1 className="sr-only">Edit {found.name}</h1><EditorLoader id={id} /></main>;
}
