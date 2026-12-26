"use server";

import { requirePermission } from "@/lib/auth/session";
import { listFindable, type Found } from "@/lib/search";

export async function loadFindable(): Promise<Found[]> {
  return listFindable(await requirePermission("workflow.view"));
}
