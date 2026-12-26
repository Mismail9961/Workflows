export const HEADER_LINKS: [label: string, href: string][] = [
  ["How it works", "/#how"], ["Features", "/#features"], ["Pricing", "/#pricing"], ["FAQ", "/#faq"], ["About", "/about"],
];

export const FOOTER_COLUMNS: { title: string; links: [label: string, href: string][] }[] = [
  { title: "Product", links: [["How it works", "/#how"], ["Features", "/#features"], ["Pricing", "/#pricing"], ["FAQ", "/#faq"]] },
  { title: "Start", links: [["Sign up", "/signup"], ["Log in", "/login"], ["Templates", "/templates"]] },
  { title: "Company", links: [["About", "/about"], ["Contact", "/contact"]] },
];

/** The ids are those of real templates. */
export const FOOTER_TEMPLATES = [
  { title: "Daily email digest", text: "Summarise new items and email them every morning.", href: "/templates/digest" },
  { title: "Alert to Slack", text: "Post to a channel when something happens.", href: "/templates/alert" },
  { title: "Approve before sending", text: "Ask a person to say yes before an email goes out.", href: "/templates/approve" },
];
