import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { admin } from "./helpers";
import { createTenant } from "../isolation/fixtures";
import { loadMember, type Member } from "@/lib/auth/member";
import { archiveAutomation, createAutomation, getAutomation, listAutomations, saveDraft } from "@/lib/automations/store";
import { db } from "@/lib/db/sql";
import { addNode, emptyGraph } from "@/lib/workflow/edit";

let a: Member;
let b: Member;
beforeAll(async () => {
  const [x, y] = [await createTenant(admin, "auto-a"), await createTenant(admin, "auto-b")];
  a = (await loadMember(x.userId, x.workspaceId))!;
  b = (await loadMember(y.userId, y.workspaceId))!;
});
afterAll(() => Promise.all([admin.end(), db().end()]));

describe("saved automations", () => {
  it("round-trips a draft, and the name follows", async () => {
    const id = await createAutomation(a, "First");
    const graph = { ...addNode(emptyGraph("First"), "slack.message").graph, name: "Renamed" };
    expect(await saveDraft(a, id, 1, graph)).toEqual({ revision: 2 });
    expect(await getAutomation(a, id)).toMatchObject({ name: "Renamed", status: "draft", draft: { graph, revision: 2 } });
    expect((await listAutomations(a))[0]).toMatchObject({ id, name: "Renamed" });
  });

  it("refuses an outdated save, even when two arrive together", async () => {
    const id = await createAutomation(a, "Race");
    const results = await Promise.all([saveDraft(a, id, 1, emptyGraph("One")), saveDraft(a, id, 1, emptyGraph("Two"))]);
    expect(results.filter((r) => "revision" in r)).toHaveLength(1);
    expect(results.filter((r) => "conflict" in r)).toHaveLength(1);
  });

  it("cannot be read, saved or deleted from another workspace", async () => {
    const id = await createAutomation(a, "Private");
    expect(await getAutomation(b, id)).toBeNull();
    expect(await saveDraft(b, id, 1, emptyGraph("Stolen"))).toHaveProperty("error");
    expect(await archiveAutomation(b, id)).toBe(false);
    expect((await listAutomations(b)).some((w) => w.id === id)).toBe(false);
    expect((await getAutomation(a, id))!.name).toBe("Private");
  });

  it("disappears when deleted, and cannot be saved again", async () => {
    const id = await createAutomation(a, "Old");
    expect(await archiveAutomation(a, id)).toBe(true);
    expect(await getAutomation(a, id)).toBeNull();
    expect(await saveDraft(a, id, 1, emptyGraph("Old"))).toHaveProperty("error");
  });
});
