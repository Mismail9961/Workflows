import type postgres from "postgres";
import type { Data } from "@/lib/workflow/node";
import type { Graph } from "@/lib/workflow/graph";

export type Tx = postgres.TransactionSql;
export type RunMode = "mock" | "live";
export const ACTIVE_STATUSES = ["queued", "validating", "running", "waiting", "approval_required"] as const;

export type NewRun = {
  workspaceId: string; workflowId: string; createdBy: string | null; mode: RunMode; payload: Data;
  source: "webhook" | "schedule" | "manual" | "test";
  /** When the event was stored before. */
  eventId?: string;
  /** A published version, or for tests a copy of the draft as it is now. */
  target: { versionId: string } | { graph: Graph };
};
export type Decision = { approved: boolean; userId: string; comment: string };

/**
 * Starts and steers runs. The app only knows this interface, so the Postgres job table behind it can be
 * replaced later. Every method joins the caller's transaction. False means the run had already moved on.
 */
export interface WorkflowOrchestrator {
  start(tx: Tx, run: NewRun): Promise<string>;
  cancel(tx: Tx, workspaceId: string, runId: string): Promise<boolean>;
  retry(tx: Tx, workspaceId: string, runId: string): Promise<boolean>;
  decide(tx: Tx, workspaceId: string, approvalId: string, decision: Decision): Promise<boolean>;
}
