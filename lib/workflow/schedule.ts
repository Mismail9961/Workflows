import { Cron } from "croner";

/** The first time after `from`, or null when it never comes again. */
export const nextTime = (cron: string, timezone: string, from = new Date()): Date | null =>
  new Cron(cron, { timezone, paused: true }).nextRun(from);
