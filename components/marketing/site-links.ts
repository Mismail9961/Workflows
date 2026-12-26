export const HEADER_LINKS: [label: string, href: string][] = [
  ["How it works", "/#how"], ["Features", "/#features"], ["Pricing", "/#pricing"], ["FAQ", "/#faq"], ["About", "/about"],
];

export const FOOTER_COLUMNS: { title: string; links: [label: string, href: string][] }[] = [
  { title: "Product", links: [["How it works", "/#how"], ["Features", "/#features"], ["Pricing", "/#pricing"], ["FAQ", "/#faq"]] },
  { title: "Start", links: [["Sign up", "/signup"], ["Log in", "/login"], ["Templates", "/templates"]] },
  { title: "Company", links: [["About", "/about"], ["Contact", "/contact"]] },
  { title: "Legal", links: [["Privacy", "/privacy"], ["Terms", "/terms"], ["Security", "/security"]] },
];
