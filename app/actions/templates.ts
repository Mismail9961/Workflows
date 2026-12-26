"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import { withPermission } from "@/lib/auth/action";
import type { FormResult } from "@/lib/auth/schemas";
import { copyTemplate } from "@/lib/templates/store";

const inputSchema = z.object({ slug: z.string().max(100), timezone: z.string().max(100) });

export async function copyTemplateAction(slug: string, timezone: string): Promise<FormResult> {
  let id: string | null = null;
  const result = await withPermission("workflow.create", async (member) => {
    const input = inputSchema.safeParse({ slug, timezone });
    id = input.success ? await copyTemplate(member, input.data.slug, input.data.timezone) : null;
    return id ? {} : { error: "This template no longer exists." };
  });
  if (result.error) return result;
  redirect(`/editor/${id}`);
}
