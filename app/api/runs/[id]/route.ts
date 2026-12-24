import { PermissionError } from "@/lib/auth/member";
import { idSchema } from "@/lib/auth/schemas";
import { requirePermission } from "@/lib/auth/session";
import { getRun } from "@/lib/runs/store";

/** The editor asks this every second during a test. A server action would hold up autosave. */
export async function GET(_: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const member = await requirePermission("run.view");
    const { id } = await params;
    const run = idSchema.safeParse(id).success ? await getRun(member, id) : null;
    return run ? Response.json(run, { headers: { "Cache-Control": "no-store" } }) : Response.json({ error: "Not found" }, { status: 404 });
  } catch (error) {
    if (error instanceof PermissionError) return Response.json({ error: error.message }, { status: 403 });
    throw error;
  }
}
