// TODO(step 7): replaced by the real conversation, checklist and plan from the AI builder.
export const MESSAGES = [
  { from: "user", text: "Every Monday, email me a summary of last week's orders and post it in Slack." },
  { from: "assistant", text: "Got it. Which email address should the summary go to?" },
  { from: "user", text: "me@company.com" },
  { from: "assistant", text: "Thanks. Which Slack channel should it be posted in?" },
] as const;

export type Requirement = { label: string; kind: "required" | "optional" | "recommended"; resolved: boolean; answer?: string };

export const REQUIREMENTS: Requirement[] = [
  { label: "When it runs", kind: "required", resolved: true, answer: "Every Monday at 9:00" },
  { label: "Where orders come from", kind: "required", resolved: true, answer: "Your shop's order export" },
  { label: "Email address", kind: "required", resolved: true, answer: "me@company.com" },
  { label: "Slack channel", kind: "required", resolved: false },
  { label: "What to do if it fails", kind: "recommended", resolved: false },
  { label: "Monthly budget", kind: "optional", resolved: false },
];

export const PLAN_STEPS = [
  "Every Monday at 9:00, start the automation.",
  "Fetch last week's orders from your shop.",
  "Ask AI to write a short summary of the orders.",
  "Email the summary to me@company.com.",
  "Post the summary in #ops on Slack.",
];

export const BUILD_STEPS = ["Checking your answers", "Creating the steps", "Connecting the steps", "Testing with sample data"];
