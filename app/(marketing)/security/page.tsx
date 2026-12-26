import type { Metadata } from "next";
import { APP_NAME } from "@/components/layout/brand";
import { PolicyPage, type PolicySection } from "@/components/marketing/policy-page";

export const metadata: Metadata = { title: "Security", description: `How ${APP_NAME} protects your accounts, keys and data.` };

const SECTIONS: PolicySection[] = [
  { id: "secrets", title: "Passwords and keys", list: [
    "Your password is stored only as a salted hash, which cannot be turned back into the password.",
    "Logins and API keys for connected apps are encrypted with AES-256-GCM, each sealed to its own workspace.",
    "A saved login is sent only to the service it belongs to.",
    "Anything that looks like a password or key is hidden in logs and before text goes to an AI.",
  ] },
  { id: "separation", title: "Workspaces are kept apart", text: ["The database itself checks which workspace a request belongs to, in addition to the app. Automated tests try to reach other workspaces and must fail."] },
  { id: "access", title: "Who can do what", text: ["Five roles, from Viewer to Owner, decide who can see, build, publish and manage. Every action is checked on our servers. Important changes are recorded."] },
  { id: "control", title: "Control over automations", list: [
    "Tests say whether they use sample data or real accounts.",
    "Published versions cannot be changed. An edit starts a new draft, and you can go back.",
    "Steps can wait for a person’s approval.",
    "Runs have limits on time and cost, and you can pause an automation.",
    "Web request steps cannot reach private or internal addresses.",
  ] },
  { id: "you", title: "What you can do", list: [
    "Use a long password that you use nowhere else.",
    "Give people the lowest role that lets them do their work.",
    "Remove connections you no longer need.",
    "Keep webhook addresses secret. Anyone who has one can start that automation. You can replace it at any time.",
  ] },
  { id: "report", title: "Report a problem", text: ["If you find a weakness, tell us through the Contact page and give us time to fix it before you share it. Please use only your own account and data when you test. No system is perfectly secure, and reports help us improve."] },
];

export default function SecurityPage() {
  return <PolicyPage eyebrow="Security" title="How We Protect Your Data" intro="What we do to keep accounts, keys and data safe, and what you can do." updated="26 December 2026" sections={SECTIONS} />;
}
