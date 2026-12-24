// TODO(step 10): replaced by real suggestions.
export const FIX_LINES = [
  { kind: "same", text: "step: Send to accounting" },
  { kind: "same", text: "  url: https://acct.example.com/api/entries" },
  { kind: "remove", text: "  body: { amount: {{amount}} }" },
  { kind: "add", text: "  body: { amount: {{amount}}, currency: \"USD\" }" },
] as const;
