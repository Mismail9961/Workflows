import { FlaskConical, History, KeyRound, ShieldCheck, Users, Wallet } from "lucide-react";
import { Card, CardDescription, CardTitle } from "@/components/ui/card";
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
    <SectionFrame id="features" title="Control without the complexity">
      <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {FEATURES.map(({ icon: Icon, title, text }) => (
          <li key={title}>
            <Card className="h-full">
              <Icon className="mb-4 size-5" aria-hidden />
              <CardTitle>{title}</CardTitle>
              <CardDescription>{text}</CardDescription>
            </Card>
          </li>
        ))}
      </ul>
    </SectionFrame>
  );
}
