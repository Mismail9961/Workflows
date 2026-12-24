# Project rules

MVP (Phase 0 + 1) of an AI Automation Platform. Full spec:
`automation_platform_architecture_v2_hybrid_cloud.md`. These rules win over the spec.

## Stack
- One Next.js app (App Router, TypeScript). No NestJS, microservices or monorepo tooling.
- PostgreSQL in Docker, plain SQL (no ORM). Auth.js. React Flow. Tailwind 3 + shadcn/ui.
- AI through `lib/ai/gateway.ts`: Anthropic first, OpenAI and Gemini as stubs.
- `WorkflowOrchestrator` interface over a Postgres job table. No Inngest or Temporal.

## Code
- Files under 250 lines, one job per file, plain names, comment only the non-obvious.
- No premature abstraction and no features outside the MVP list. Extension points are TODOs.
- Do not build: mobile apps, own-cloud adapters, Python/browser runtimes, desktop/IoT,
  payments, dedicated worker pools.

## Security (non-negotiable)
- Every API route checks permissions on the server with `requirePermission()`.
- Every workspace-owned table has `workspace_id`, indexes starting with it, and RLS.
- Cross-workspace isolation is covered by automated tests.
- Secrets are AES-256-GCM encrypted and never appear in workflow JSON, prompts, logs or responses.
- The HTTP node blocks private and metadata addresses (SSRF) and supports allowed hosts.
- Never run user or AI code inside the Next.js process. AI output is data checked by zod.
- `workflow_versions` rows are never updated (trigger).

## Features (MVP)
1. Auth, workspaces, invitations; roles Owner, Admin, Builder, Operator, Viewer.
2. AI builder chat, one topic at a time, requirement checklist (required/optional/recommended,
   resolved or not), plain-language plan the user can correct, then zod-checked graph JSON.
3. Editor: add/delete/duplicate/reconnect, side panel, undo/redo, autosave, minimap, fit,
   searchable node drawer, status dots. Shortcuts: Cmd/Ctrl+Z, Delete, Cmd/Ctrl+S, `/`.
4. Nodes: webhook, schedule, manual, HTTP, if/else, switch, delay, transform, AI call, Gmail send,
   Slack message, Sheets add row, approval. One file each: schema, config form, fixture, `execute()`.
5. Testing: validation, mock, live (warn on side effects), full workflow. Label MOCK or LIVE.
6. Publish to immutable version and activate triggers; edits make a new draft; rollback.
7. Run list, node timeline, redacted logs, retry, cancel, approve/reject.
8. Shared Node worker: per-workspace concurrency; per-run time, memory, cost caps.
   Idempotency key: workspace + version + event + node + attempt.
9. Monthly workspace and automation budgets; `budget_paused`, notify, manual resume, fake top-up.
10. AI fix suggestions from redacted diagnostics, shown as a diff, applied only on approval.
11. Connections: OAuth for Google and Slack, API key for others; test, reconnect, revoke.
12. In-app and email alerts: failed runs, budget warnings, approvals.
13. Template gallery that clones into the workspace.

## UI
Black and white, thin borders, generous spacing; color only for status, plus one blue accent for
labels, active states and calls to action. Tokens live in
`app/globals.css` and `tailwind.config.ts`. Every page needs loading, empty (with next action),
error (with retry) and mobile layouts. Plain language, no jargon like "IR" or "orchestrator".
Keyboard accessible, visible focus, ARIA labels, contrast at least 4.5:1.

## Working method
Build one step, run `pnpm check`, then stop for review. Record judgement calls in
`docs/DECISIONS.md`. Ask only when a wrong guess would be costly to undo.

Steps: 1 setup/shell · 2 database + seed + isolation tests · 3 auth and permissions ·
4 workflow schema and node registry · 5 editor · 6 worker and runs · 7 AI builder ·
8 connections and connectors · 9 publish and rollback · 10 budgets, alerts, AI fix ·
11 templates and polish.
