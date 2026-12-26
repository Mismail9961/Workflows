import type { Metadata } from "next";
import { APP_NAME } from "@/components/layout/brand";
import { PolicyPage, type PolicySection } from "@/components/marketing/policy-page";

export const metadata: Metadata = { title: "Terms of use", description: `The rules for using ${APP_NAME}.` };

// TODO: add the operator's legal name and governing law, and have a lawyer check this before launch.
const SECTIONS: PolicySection[] = [
  { id: "agree", title: "Using the service", text: [
    `By creating an account or using ${APP_NAME} you agree to these terms. If you use it for an organization, you confirm that you may agree for it. You must be old enough to enter into an agreement where you live.`,
  ] },
  { id: "preview", title: "An early preview", text: [
    "The service is a free preview. Features can change, stop working or be removed. Do not rely on it for anything where a mistake or delay could cause serious harm. We will tell you before we start charging, and you will not be charged without agreeing.",
  ] },
  { id: "account", title: "Your account", text: [
    "Give correct details, keep your password to yourself and tell us if someone else gets in. You are responsible for what happens in your account and for the people you invite to your workspace.",
  ] },
  { id: "rules", title: "What is not allowed", list: [
    "Breaking the law or the rights of others.",
    "Spam, scams, harmful software or pretending to be someone else.",
    "Collecting or using personal data without a valid reason.",
    "Getting into systems or accounts you have no permission to use, including ours.",
    "Overloading the service or getting around its limits.",
    "Breaking the rules of the apps you connect.",
  ] },
  { id: "automations", title: "Your automations", text: [
    "Automations act for you, with the accounts you connect. A live test or published automation can send real messages and change real data. Check and test each one before you publish it.",
    "Budgets help limit spending, but runs already in progress finish, so a limit can be passed by a little.",
  ] },
  { id: "ai", title: "AI answers", text: ["AI can be wrong. Check what it suggests before you use it, and do not let it decide alone on matters such as health, law, money or jobs."] },
  { id: "content", title: "Your content", text: ["What you put in stays yours. You allow us to store, process and send it only as needed to run the service for you. You confirm that you may use it this way."] },
  { id: "ending", title: "Ending", text: [
    "You can stop at any time, delete your workspace in Settings and ask us to delete your account. We may pause or close an account that breaks these terms or puts others at risk. Where we can, we will warn you first.",
  ] },
  { id: "liability", title: "Responsibility", text: [
    "The service is provided as it is, without a promise that it is always available or free of errors. As far as the law allows, we are not responsible for indirect losses, such as lost profit or lost data.",
    "Nothing here limits rights or responsibilities that the law does not allow us to limit.",
  ] },
  { id: "changes", title: "Changes", text: ["We may update these terms and will change the date at the top. We will tell you about important changes before they apply."] },
];

export default function TermsPage() {
  return <PolicyPage eyebrow="Legal" title="Terms of Use" intro={`The rules for using ${APP_NAME}, in plain language.`} updated="26 December 2026" sections={SECTIONS} />;
}
