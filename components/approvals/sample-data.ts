// TODO(step 6): replaced by real approval requests.
export const APPROVALS = [
  { id: "p1", automation: "New lead to sheet", ask: "Add 3 new leads to “Sales leads”?", when: "3 hours ago" },
  { id: "p2", automation: "Refund helper", ask: "Refund $48.00 to order #1042?", when: "Yesterday" },
];

export const APPROVAL_DETAIL = {
  question: "Add 3 new leads to “Sales leads”?",
  willDo: ["Add 3 rows to the “Sales leads” sheet", "Send a welcome email to each lead"],
  data: ["Ada Lovelace · ada@example.com", "Grace Hopper · grace@example.com", "Alan Turing · alan@example.com"],
};
