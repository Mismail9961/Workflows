import type { Metadata } from "next";
import { EditorLoader } from "@/components/editor/editor-loader";
import { requirePageAccess } from "@/lib/auth/session";

export const metadata: Metadata = { title: "Editor" };

// TODO(step 5): load the real draft.
export default async function EditorPage() {
  await requirePageAccess("workflow.edit");
  return <EditorLoader />;
}
