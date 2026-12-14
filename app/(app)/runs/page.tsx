import type { Metadata } from "next";
import { PageShell } from "@/components/layout/page-shell";
import { RunsView, type ViewState } from "@/components/runs/runs-view";

export const metadata: Metadata = { title: "Runs" };
const STATES: ViewState[] = ["data", "empty", "loading", "error"];

export default async function RunsPage({ searchParams }: { searchParams: Promise<{ state?: string }> }) {
  const { state } = await searchParams;
  return (
    <PageShell title="Runs" description="The history of every run.">
      <RunsView state={STATES.find((s) => s === state) ?? "empty"} />
    </PageShell>
  );
}
