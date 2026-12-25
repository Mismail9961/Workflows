import { can, type Member } from "@/lib/auth/member";
import { listAutomations } from "@/lib/automations/store";
import { listRuns } from "@/lib/runs/store";
import { listTemplates } from "@/lib/templates/store";

export type Found = { kind: "automation" | "run" | "template"; id: string; label: string; hint: string; href: string };

/** Everything the search box can jump to in this workspace, apart from the pages. */
export async function listFindable(member: Member): Promise<Found[]> {
  const [automations, runs, templates] = await Promise.all([listAutomations(member), can(member, "run.view") ? listRuns(member, { limit: 20 }) : [], listTemplates(member)]);
  return [
    ...automations.map((a) => ({ kind: "automation" as const, id: a.id, label: a.name, hint: "Automation", href: `/automations/${a.id}` })),
    ...runs.map((r) => ({ kind: "run" as const, id: r.id, label: r.name, hint: `Run, ${r.label.toLowerCase()}, ${r.when}`, href: `/runs/${r.id}` })),
    ...templates.map((t) => ({ kind: "template" as const, id: t.slug, label: t.name, hint: "Template", href: `/templates/${t.slug}` })),
  ];
}
