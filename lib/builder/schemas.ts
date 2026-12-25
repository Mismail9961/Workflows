import { z } from "zod";

// What the AI may answer. Descriptions are sent along and act as instructions.
const text = (max: number) => z.string().trim().min(1).max(max);

export const checklistItemSchema = z.object({
  label: text(80).describe("Short and plain, such as 'Slack channel'"),
  kind: z.enum(["required", "recommended", "optional"]),
  answer: z.string().trim().max(500).describe("What the person said or clearly implied. Empty while unknown. Never a guess."),
});
export const turnSchema = z.object({
  reply: text(2000).describe("What to say to the person. Ask about one topic at most."),
  checklist: z.array(checklistItemSchema).min(1).max(15),
});
export const planSchema = z.object({
  title: text(100).describe("A short name for the automation"),
  steps: z.array(text(400)).min(1).max(20).describe("What happens, in order, one plain sentence each"),
  approvals: z.array(text(300)).max(5).describe("Everything a person wants to check or approve before it continues, such as 'You check the reply before it is sent'. Empty only if nobody asked to check anything."),
  accounts: z.array(z.enum(["Google", "Slack", "Another service that needs a key"])).max(3).describe("Accounts that must be connected"),
  onFailure: text(400).describe("What happens when a step fails"),
  assumptions: z.array(text(300)).max(8).describe("Anything the person did not confirm"),
});
export const buildSchema = z.object({
  name: text(100),
  timezone: text(60),
  exampleData: z.record(z.string(), z.unknown()).describe("For a webhook start: realistic made-up data with exactly the fields the steps use. Otherwise empty."),
  steps: z.array(z.object({
    key: z.string().regex(/^[a-z][a-z0-9_]{0,30}$/).describe("Unique, such as send_email"),
    type: text(60),
    label: text(80).describe("Short name shown to the person"),
    config: z.record(z.string(), z.unknown()),
    after: z.array(z.object({ step: text(40), path: z.string().max(64).describe("The way out of that step: out, true, false, or a switch path id") })).max(10),
  })).min(2).max(40),
});

export type ChecklistItem = z.infer<typeof checklistItemSchema>;
export type Plan = z.infer<typeof planSchema>;
export type Blueprint = z.infer<typeof buildSchema>;
