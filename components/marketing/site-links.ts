export const HEADER_LINKS: [label: string, href: string][] = [
  ["How it works", "/#how"], ["Features", "/#features"], ["Pricing", "/#pricing"], ["FAQ", "/#faq"], ["About", "/about"],
];

export const FOOTER_COLUMNS: { title: string; links: [label: string, href: string][] }[] = [
  { title: "Product", links: [["How it works", "/#how"], ["Features", "/#features"], ["Pricing", "/#pricing"], ["FAQ", "/#faq"]] },
  { title: "Start", links: [["Sign up", "/signup"], ["Log in", "/login"], ["Templates", "/templates"]] },
  { title: "Company", links: [["About", "/about"], ["Contact", "/contact"]] },
  { title: "Legal", links: [["Privacy", "/privacy"], ["Terms", "/terms"], ["Security", "/security"]] },
];

/** The ids are those of real templates. */
export const FOOTER_TEMPLATES = [
  { title: "Scheduled report", text: "Fetch data every morning, summarise it and email the report.", href: "/templates/scheduled-report" },
  { title: "Sort new emails", text: "Classify an incoming email, log it in a sheet and tell Slack.", href: "/templates/email-triage" },
  { title: "Approved support replies", text: "Draft a reply and send it only after a person approves.", href: "/templates/support-reply" },
];
