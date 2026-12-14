import type { LucideIcon } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardDescription, CardTitle } from "@/components/ui/card";

type TemplateCardProps = { icon: LucideIcon; title: string; description: string; apps: string[]; onUse?: () => void };

export function TemplateCard({ icon: Icon, title, description, apps, onUse }: TemplateCardProps) {
  return (
    <Card interactive className="flex flex-col gap-4">
      <Icon className="size-5" aria-hidden />
      <div className="flex-1">
        <CardTitle>{title}</CardTitle>
        <CardDescription>{description}</CardDescription>
      </div>
      <div className="flex flex-wrap gap-1.5">{apps.map((a) => <Badge key={a}>{a}</Badge>)}</div>
      <Button variant="outline" onClick={onUse}>Use this template</Button>
    </Card>
  );
}
