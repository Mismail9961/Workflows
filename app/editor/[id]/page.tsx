import type { Metadata } from "next";
import { EditorLoader } from "@/components/editor/editor-loader";

export const metadata: Metadata = { title: "Editor" };

// TODO(step 3): require a signed-in user with edit permission. TODO(step 5): load the real draft.
export default function EditorPage() {
  return <EditorLoader />;
}
