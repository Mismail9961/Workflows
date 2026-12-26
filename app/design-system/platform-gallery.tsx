"use client";

import { Activity, Mail, MessageSquare, Webhook } from "lucide-react";
import { BudgetMeter } from "@/components/platform/budget-meter";
import { ChatBubble } from "@/components/platform/chat-bubble";
import { ChecklistItem } from "@/components/platform/checklist-item";
import { ConnectionCard } from "@/components/platform/connection-card";
import { DiffViewer } from "@/components/platform/diff-viewer";
import { Edge } from "@/components/platform/edge";
import { ModeLabel } from "@/components/platform/mode-label";
import { NodeCard, type NodeState } from "@/components/platform/node-card";
import { NodeDrawerList } from "@/components/platform/node-drawer";
import { PermissionMatrix } from "@/components/platform/permission-matrix";
import { RunTimelineRow } from "@/components/platform/run-row";
import { SettingsPanel } from "@/components/platform/settings-panel";
import { TemplateCard } from "@/components/platform/template-card";
import { Input } from "@/components/ui/input";
import { Row, Section } from "./section";

const nodeStates: NodeState[] = ["default", "selected", "running", "success", "error", "waiting", "disabled"];
const options = [
  { id: "http", label: "HTTP request", description: "Call any web address", icon: Webhook },
  { id: "slack", label: "Slack message", description: "Post to a channel", icon: MessageSquare },
  { id: "gmail", label: "Send email", description: "Send with Gmail", icon: Mail },
];

export function PlatformGallery() {
  return (
    <>
      <Section title="Steps and connections">
        <Row label="Step states">{nodeStates.map((s) => <NodeCard key={s} icon={Activity} title="HTTP request" subtitle="GET /orders" state={s} />)}</Row>
        <Row label="Edges"><Edge /><Edge state="active" label="If paid" /><Edge state="error" /></Row>
        <div className="max-w-sm rounded-lg border"><div className="p-4"><NodeDrawerList options={options} onPick={() => {}} /></div></div>
        <div className="h-72 max-w-sm overflow-hidden rounded-lg border">
          <SettingsPanel title="HTTP request" mode="live"><Input aria-label="Address" defaultValue="https://api.example.com" /></SettingsPanel>
        </div>
        <Row><ModeLabel mode="mock" /><ModeLabel mode="live" /></Row>
      </Section>
      <Section title="Builder">
        <div className="space-y-3">
          <ChatBubble from="assistant">Where should the summary be sent?</ChatBubble>
          <ChatBubble from="user">To the #ops channel in Slack.</ChatBubble>
          <ChatBubble from="assistant" pending>Thinking…</ChatBubble>
        </div>
        <ul className="divide-y rounded-lg border px-4">
          <ChecklistItem label="Trigger" kind="required" resolved answer="Every Monday at 9:00" />
          <ChecklistItem label="Slack channel" kind="required" resolved={false} />
          <ChecklistItem label="Retry on failure" kind="recommended" resolved={false} />
        </ul>
      </Section>
      <Section title="Runs">
        <ul className="rounded-lg border px-4">
          <RunTimelineRow step={{ name: "Webhook received", status: "success", label: "Done", duration: "12 ms" }} />
          <RunTimelineRow step={{ name: "HTTP request", status: "danger", label: "Failed", duration: "5.0 s", detail: "503 Service Unavailable" }} />
          <RunTimelineRow step={{ name: "Approval", status: "waiting", label: "Waiting" }} />
        </ul>
        <DiffViewer lines={[{ kind: "same", text: "timeout: 10s" }, { kind: "remove", text: "retries: 0" }, { kind: "add", text: "retries: 3" }]} />
      </Section>
      <Section title="Budgets, connections, templates, roles">
        <div className="max-w-md space-y-4"><BudgetMeter label="Workspace budget" used={42_000_000} limit={100_000_000} /><BudgetMeter label="Weekly report" used={85_000_000} limit={100_000_000} /><BudgetMeter label="Invoice sync" used={100_000_000} limit={100_000_000} /></div>
        <div className="grid gap-3 md:grid-cols-2">
          <ConnectionCard icon={MessageSquare} name="Slack" account="acme.slack.com" status="connected" />
          <ConnectionCard icon={Mail} name="Gmail" status="needs-reconnect" />
        </div>
        <TemplateCard icon={Mail} title="Daily email digest" description="Summarise new items and email them." apps={["Gmail", "Schedule"]} />
        <PermissionMatrix roles={["Owner", "Builder", "Viewer"]} rows={[{ permission: "Publish", roles: { Owner: true, Builder: true } }, { permission: "Edit billing", roles: { Owner: true } }]} />
      </Section>
    </>
  );
}
