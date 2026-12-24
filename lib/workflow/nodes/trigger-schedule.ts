import { Cron } from "croner";
import { z } from "zod";
import { isTimezone } from "../graph";
import { defineNode } from "../node";

/** Five parts only: anything more frequent than once a minute is not offered. */
function isCron(value: string) {
  if (value.split(/\s+/).length !== 5) return false;
  try {
    return new Cron(value, { paused: true }).nextRun() !== null;
  } catch {
    return false;
  }
}

export const triggerSchedule = defineNode({
  type: "trigger.schedule", version: 1, name: "Schedule", category: "Triggers",
  description: "Starts at set times.",
  schema: z.strictObject({
    cron: z.string("Enter when it should run.").trim().refine(isCron, "Enter five parts, such as 0 9 * * 1 for Mondays at 9:00."),
    timezone: z.string("Enter a time zone.").trim().refine(isTimezone, "Enter a time zone such as Europe/London."),
  }),
  fields: [
    { key: "cron", kind: "text", label: "When", placeholder: "0 9 * * 1", hint: "Minute, hour, day, month, weekday. 0 9 * * 1 means Mondays at 9:00." },
    { key: "timezone", kind: "text", label: "Time zone", placeholder: "Europe/London" },
  ],
  defaults: { cron: "0 9 * * 1", timezone: "UTC" },
  sideEffect: () => null,
  pure: true,
  fixture: { config: { cron: "0 9 * * 1", timezone: "UTC" }, data: { scheduledFor: "2026-01-05T09:00:00Z" } },
  mock: () => ({ scheduledFor: "2026-01-05T09:00:00Z" }),
  execute: (_, { data }) => ({ kind: "done", output: data }),
});
