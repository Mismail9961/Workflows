import type { Metadata } from "next";
import { APP_NAME } from "@/components/layout/brand";
import { PolicyPage, type PolicySection } from "@/components/marketing/policy-page";

export const metadata: Metadata = { title: "Privacy policy", description: `What ${APP_NAME} stores, why, for how long and who else receives it.` };

const link = "text-foreground underline underline-offset-4";

// Describes what the code does. Update it when storage, cookies, AI providers or permissions change.
const SECTIONS: PolicySection[] = [
  { id: "collect", title: "What we store", list: [
    "Your account: name, email address and a scrambled (hashed) form of your password. We cannot read the password.",
    "Your sign-ins: when you signed in and which browser you used, so you can see and end them. To stop password guessing, we also count recent attempts by email and IP address, usually for about a day.",
    "Your workspace: its members, roles, invitations, automations and a record of important changes.",
    "Your conversations with the AI builder.",
    "Your runs: what went into and came out of each step, errors and cost.",
    "Your connections: the account name and the access you gave us, encrypted.",
  ] },
  { id: "use", title: "How we use it", text: [
    "We use this data to run the service: to sign you in, carry out your automations, show you what happened, send alerts and keep the service safe.",
    "We do not sell your data, show ads or use tracking or analytics tools.",
  ] },
  { id: "ai", title: "What AI receives", text: [
    "Messages you write to the AI builder, and the text of “Ask AI” steps, are sent to Google Gemini to get an answer. If you ask for a suggested fix, we send the error and the step’s settings, but not the values that went through it.",
    "Anything that looks like a password or key is hidden first. This check can miss things, so do not type secrets into a message.",
    "During the preview we may use Gemini’s free plan. On that plan Google may use what is sent, and the answers, to improve its products, and people at Google may read it. Please do not send personal or confidential data to AI features.",
  ] },
  { id: "google", title: "Google and Slack accounts", text: [
    "If you connect Google, we ask to send email and to view and edit your sheets. We use this only for the steps you add: sending the email or adding the row. We never ask for permission to read your email.",
    "If you connect Slack, we ask only to post messages.",
    <>{APP_NAME}’s use and transfer of information received from Google APIs follows the <a className={link} href="https://developers.google.com/terms/api-services-user-data-policy">Google API Services User Data Policy</a>, including its Limited Use requirements.</>,
    "You can remove a connection at any time on the Connections page. We delete our copy and then ask Google or Slack to end the access.",
  ] },
  { id: "share", title: "Who else receives data", text: ["Only those needed to do what you asked:"], list: [
    "The apps and web addresses you put in an automation.",
    "Google, for the AI features described above.",
    "Companies that host the service or deliver its email for us.",
    "Members of your workspace, depending on their role. Your builder conversations are visible only to you.",
    "Authorities, when the law requires it.",
  ] },
  { id: "keep", title: "How long we keep it", list: [
    "Details of finished runs: 7 days, unless the workspace owner chooses otherwise in Settings.",
    "The runs themselves: 30 days, unless the owner chooses otherwise.",
    "Sign-ins: they stop working after 30 days at most.",
    "Everything else in a workspace: until it is removed or the workspace is deleted. Deleting a workspace removes its automations, runs and connections for everyone.",
    "Your account: until you ask us to delete it.",
  ] },
  { id: "cookies", title: "Cookies", text: [
    "We use only cookies the site needs: to keep you signed in, protect forms, remember which workspace you chose, finish signing up and show a problem with connecting an account. Your light or dark choice is saved in your browser.",
  ] },
  { id: "rights", title: "Your choices", text: [
    "You can ask for a copy of your data, have it corrected or have your account deleted. Depending on where you live, you may have more rights, including complaining to your data protection authority. Use the Contact page to ask.",
  ] },
  { id: "changes", title: "Changes", text: ["When we change this policy we update the date at the top. If a change matters to how we use your data, we will tell you first."] },
];

export default function PrivacyPage() {
  return <PolicyPage eyebrow="Legal" title="Privacy Policy" intro={`What ${APP_NAME} stores about you, why, and what you can do about it.`} updated="26 December 2026" sections={SECTIONS} />;
}
