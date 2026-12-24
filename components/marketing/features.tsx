import { FlaskConical, History, KeyRound, ShieldCheck, Users, Wallet } from "lucide-react";
import { SectionFrame } from "./section-frame";

const FEATURES = [
  { icon: FlaskConical, title: "Test before it is live", text: "Try each step with sample data, then with real accounts. Every test says which one it is." },
  { icon: History, title: "Safe versions", text: "Published versions never change. Edits start a new draft, and you can roll back." },
  { icon: Wallet, title: "Budgets you control", text: "Set monthly limits. We pause and tell you before anything runs up a bill." },
  { icon: KeyRound, title: "Secrets stay secret", text: "Keys are encrypted and never appear in your automations, logs or AI prompts." },
  { icon: ShieldCheck, title: "Approvals", text: "Ask a person to approve a step before it does something that matters." },
  { icon: Users, title: "Built for teams", text: "Roles for owners, builders, operators and viewers." },
];

export function Features() {
  return (
    <SectionFrame id="features" inverse title={<>Control without the <span className="accent">complexity</span></>}>
      <ul className="grid border-l border-t border-background/15 sm:grid-cols-2 lg:grid-cols-3">
        {FEATURES.map(({ icon: Icon, title, text }) => (
          <li key={title} className="group border-b border-r border-background/15 p-8 transition-colors duration-slow hover:bg-background/[0.04] md:p-10">
            <Icon className="mb-6 size-5 transition-transform duration-slow group-hover:-translate-y-0.5" aria-hidden />
            <h3 className="text-lg font-semibold tracking-tight">{title}</h3>
            <p className="mt-2 leading-relaxed text-background/70">{text}</p>
          </li>
        ))}
      </ul>
    </SectionFrame>
  );
}
