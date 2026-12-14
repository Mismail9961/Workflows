# AI Automation Platform — Complete Product & Technical Architecture

**Document status:** Requirements consolidated; Hybrid Managed Cloud decision confirmed and incorporated (v2)  
**Product type:** Independent AI Automation SaaS  
**Primary interfaces:** Web application + Android and iOS applications  
**Core principle:** One workflow definition, a central control plane, and selectable execution environments.

---

## 1. Product vision

Build a platform where a user describes an outcome in natural language, the AI interviews the user to collect every required detail, creates a structured automation, and presents it in a visual editor. The user can inspect, edit, add, delete, reconnect, and test individual nodes or the whole workflow. Once valid, the user publishes it either to a connected cloud account or to the platform's managed execution infrastructure.

The platform must support ordinary automations, multi-step workflows, AI agents, integrations, webhooks, schedules, code execution, browser automation, data processing, and—through later specialized runtimes—desktop and IoT automation.

### Product promise

> Describe what you want to automate. AI gathers everything it needs, builds your workflow, lets you test and edit every node, and publishes it to your chosen cloud.

### Product boundaries

- This is an automation product, not a website builder.
- The platform's dashboard, AI planning, workflow state, scheduling, permissions, billing, and monitoring remain in the platform control plane.
- A customer's connected cloud is primarily an execution target. Only compatible automation functions/runtimes are deployed there.
- The managed-cloud option uses an **automatic hybrid capacity model**: ordinary eligible workloads run in a shared managed worker pool, while qualifying or customer-selected workloads run on dedicated worker capacity. Specialized/untrusted code always receives an appropriate sandbox boundary.
- No public automation marketplace is planned. The platform supplies curated templates.

---

## 2. Confirmed requirements

1. Web application and Android/iOS apps.
2. User provides a detailed prompt; AI asks follow-up questions until the automation requirements are complete.
3. Broad target audience: individuals, freelancers, businesses, agencies, developers, and teams.
4. Broad automation scope, subject to runtime and safety compatibility.
5. English UI initially.
6. Prompt-first creation.
7. AI collects missing details, including app connections such as Gmail and Slack.
8. AI should generate the requested workflow, subject to validation and supported capabilities.
9. Workflow requirements determine the needed triggers, integrations, nodes, and runtime.
10. AI gathers the required logic and configuration before building the final workflow.
11. TypeScript/JavaScript is the primary platform and execution language; Python is an additional runtime. Java is not recommended as the primary language for this stack.
12. Monochrome black-and-white editor theme; nodes and connections should be easy to inspect.
13. Manual and automatic testing.
14. Changes to a published workflow are saved as a new draft/version and require republishing.
15. AI explains errors and proposes fixes; changes require user approval before applying.
16. Evaluate Vercel and other providers based on workload compatibility.
17. Users connect their own provider accounts through guided setup.
18. Users receive advanced controls, with AI recommendations and user choice.
19. Managed Cloud uses the confirmed **Automatic Hybrid** model: shared worker capacity by default, dedicated worker capacity when workload, isolation, plan, or customer preference requires it, plus per-run sandboxing for untrusted/specialized code.
20. AI recommends CPU/memory/runtime settings; the user can override them within provider limits.
21. Pay-as-you-go pricing based on actual resource use and workload intensity.
22. No platform hosting charge for execution performed in the customer's own cloud. Other separately disclosed platform services may still have charges.
23. OpenAI, Anthropic, and Gemini model families; model selection or automatic selection. Free tier includes limited platform-funded tokens. Paid users may use BYOK.
24. Connectors and plugins for external services.
25. Integration catalogue priorities to be chosen from actual user demand; initial suggestions appear later in this document.
26. Credential storage approach to be secure and easy to operate; recommendation appears later.
27. Users can create teams and assign custom access permissions.
28. Sandboxed execution.
29. Alerts on automation failures.
30. Execution logs, errors, and operational monitoring.
31. Users decide when to publish or execute.
32. Per-automation and workspace monthly budget limits. When reached, new work is paused and the user is alerted. Top-up plus manual resume is required.
33. Versioning and rollback recommendation appears later.
34. Platform-provided templates; no public marketplace.
35. Retention and data-region recommendation appears later.
36. Users should be able to create AI automations, workflows, and agents through prompts with minimal technical effort.
37. Technology choices are recommendations in this document.
38. MVP scope is recommended in this document.
39. Launch should target broad adoption, but the rollout should begin with a controlled beta.
40. Scale should be designed for growth, without claiming that a sub-$100 prototype budget can support a large public workload.

---

## 3. Important architectural decisions and constraints

### 3.1 Control plane versus execution plane

The product has two distinct planes:

**Control plane (always operated by the platform):**
- User, workspace, team, and role management.
- Prompt sessions and AI planning.
- Workflow definitions and immutable versions.
- Trigger registration, scheduling, queues, and orchestration state.
- Approval policies and approval requests.
- Deployment metadata and cloud account connections.
- Usage metering, budget enforcement, billing, audit logs, and notifications.
- Execution timelines and central monitoring.

**Execution plane (customer-selected):**
- Compatible automation functions and node actions.
- Supported custom-code tasks.
- Optional browser/runtime workers where the selected provider supports them.
- Result and status callbacks to the control plane.

The control plane sends signed, short-lived execution requests to the selected execution target and receives results. The customer cloud does not own the source of truth for workflow state or schedules.

### 3.2 Deployment isolation recommendation

Do not create a separate cloud project for every node. That would increase build time, deployment count, operational complexity, and cost. Managed Cloud follows the confirmed Automatic Hybrid model described in Section 27: shared capacity for eligible standard workloads, dedicated capacity for qualifying or customer-selected workloads, and per-run sandboxing for untrusted code. A dedicated VPS is not, by itself, a sufficient sandbox boundary for arbitrary customer code.

The platform should deploy one logical runtime package per workspace/provider/environment where appropriate, but execute each run in its own bounded context. Workflow versions, workspace data, credentials, and run records remain separately scoped.

### 3.3 Provider compatibility is mandatory

A workflow is not publishable merely because the graph is valid. Every node must be checked against the chosen runtime's capabilities, package availability, CPU and memory limits, execution duration, network access, file support, and security configuration.

If a node is unsupported, publishing is blocked with:
- The exact unsupported node and configuration.
- The specific provider/runtime limitation.
- The reason the workflow cannot run there.
- Supported alternatives, if available.

Do not silently move a customer's workload to a different cloud. Any provider change requires explicit user selection and consent.

### 3.4 The under-$100 budget

Treat the stated under-$100 initial budget as a prototype/development budget, not as a promise of production hosting for thousands of users. It may be possible to build an early prototype using free tiers and low-cost services, but production usage introduces database, orchestration, model API, browser, logging, storage, network, and cloud execution costs. Third-party AI and integration costs are separate from core infrastructure.

Start with usage limits and a closed beta. Avoid promising unlimited automation or unlimited free execution.

---

## 4. Recommended technology stack

| Layer | Recommendation | Reason |
|---|---|---|
| Monorepo | pnpm + Turborepo | Shared types, node SDK, UI packages, and mobile/web packages |
| Web application | Next.js + React + TypeScript | Main product interface and responsive editor |
| UI | Tailwind CSS + accessible component library | Consistent monochrome interface |
| Visual workflow canvas | React Flow / XYFlow | Custom nodes, ports, edges, selection, zoom, and graph editing |
| Mobile apps | React Native + Expo + Expo Router | Shared app foundation for Android and iOS |
| Mobile editor | Shared web editor rendered inside native WebView initially | Achieves functional parity without maintaining two separate graph editors |
| Backend API | NestJS with TypeScript | Modular control-plane services and clear boundaries |
| API contract | REST + OpenAPI; SSE/WebSocket for live updates | Predictable client/server contract and execution streaming |
| Database | PostgreSQL | Transactions, relational tenancy, audit history, and JSONB workflow graphs |
| Auth | Supabase Auth initially | Reduces early auth implementation effort; supports web/mobile clients |
| Database authorization | PostgreSQL Row Level Security (RLS) | Defence-in-depth tenant isolation |
| Object storage | Supabase Storage initially; abstraction for S3/R2 later | Store large logs, artifacts, uploaded files, and exports outside core tables |
| Orchestration | Inngest initially behind an internal adapter | Durable steps, waits, retries, concurrency, and low-friction prototype path |
| Future orchestration option | Temporal | Evaluate when advanced durable execution, self-hosting, and operational needs justify it |
| Main worker | Node.js / TypeScript | Primary workflow node runtime |
| Additional runtime | Python in isolated workers/sandboxes | Data processing and Python-specific libraries |
| Browser automation | Playwright in isolated browser workers | Browser workflows should not run inside the main API process |
| AI integration | Internal Model Gateway | One interface for OpenAI, Anthropic, and Gemini |
| Connector integration | Internal Connector SDK + provider adapters | Avoid binding the whole product to one connector vendor |
| Telemetry | OpenTelemetry-compatible traces, metrics, and logs | Correlate workflow, node, deployment, and provider operations |
| Payments | Provider-neutral billing interface | Choose payment processor after country/entity eligibility and pricing are confirmed |

### Why not Java?

Java is capable, but it adds another runtime and does not provide a compelling advantage for this product's first version. TypeScript can power the web app, mobile-facing API, control plane, node SDK, and the first execution runtime. Python covers specialist data and AI tasks. Java can be reconsidered only if a future enterprise integration genuinely requires it.

### Mobile editor approach

A full graph editor is interaction-heavy. Maintaining separate web and native editors at launch risks behaviour drift. Build the authoritative editor once for the web and embed it in the Expo apps through a native WebView. Use native screens for login, notifications, account connections, usage, and monitoring. Share a design system and API client. A fully native canvas can be considered later if user research proves the WebView editor is inadequate.

---

## 5. Product modules

### 5.1 Public and account module
- Landing page and product explanation.
- Signup, login, email verification, password reset, optional social login.
- User profile and security settings.
- Workspace creation and invitations.
- Onboarding that asks what the user wants to automate.

### 5.2 Workspace dashboard
- Overview of active, paused, draft, and failed automations.
- Recent executions and alerts.
- Resource usage and budget remaining.
- Connected apps and cloud providers.
- Templates and onboarding recommendations.
- Team members and permissions.

### 5.3 AI Automation Builder
- Chat-first prompt interface.
- Requirement discovery and clarification.
- Integration discovery and connection links.
- Trigger, data, condition, output, and failure-policy collection.
- Workflow plan preview.
- Graph generation from a typed intermediate representation.
- AI repair suggestions with explicit approval before applying changes.

### 5.4 Visual Editor
- Canvas with nodes, ports, connections, zoom, pan, minimap, and auto-layout.
- Add, delete, duplicate, reconnect, and configure nodes.
- Undo/redo and autosave.
- Node details panel showing fields, credentials, inputs, outputs, and tests.
- Manual node execution, automatic step-through, and whole-workflow test.
- Version comparison and change indicators.
- Monochrome styling; semantic status indicators may use restrained accessible accents.

### 5.5 Template library
- Templates written and maintained by the platform.
- Search by app, task, trigger, category, and complexity.
- Template preview showing required integrations, scopes, and estimated usage.
- Clone template into a user's workspace; never modify the source template.
- No public user-to-user marketplace in the initial product.

### 5.6 Integrations and credentials
- Connector catalogue.
- OAuth connection wizard where supported.
- API-key/token form for services without OAuth.
- Permission/scope explanation before authorization.
- Connection test, reconnect, revoke, and delete.
- Workspace-level connection sharing with role checks.

### 5.7 Cloud connections and deployment
- Connect Vercel, Cloudflare, or AWS account.
- Guided account/project/region selection.
- Least-privilege permissions and connection validation.
- Select own-cloud or platform-managed execution.
- Resource profile recommendation and advanced override.
- Compatibility report, deployment status, endpoint/runtime metadata, and disconnect flow.

### 5.8 Execution centre
- Run history with status and duration.
- Node-by-node execution timeline.
- Logs, input/output previews, redacted error traces, and artifacts.
- Retry failed node or run where safe.
- Cancel, pause, resume, replay, and approve actions.
- Usage cost per run and per node.

### 5.9 Billing and budgets
- Usage ledger.
- Workspace monthly budget.
- Per-automation budget.
- Usage estimates before publishing.
- Actual metered usage after execution.
- Credits/top-up and invoices/receipts.
- Budget alerts and pause/resume workflow.

### 5.10 Team and administration
- Workspace members and invitations.
- Custom roles and granular permissions.
- Audit log.
- Workspace settings, region, and retention.
- Platform-level internal admin console for support and abuse review.

---

## 6. Core user journey

1. User creates an account and workspace.
2. User opens **Create Automation** and submits a natural-language prompt.
3. AI classifies the request and creates a requirement checklist.
4. AI asks questions one topic at a time, or groups related questions when convenient.
5. When a service is required, AI explains why it is needed and presents a secure connection action.
6. User authorizes the required account and scopes.
7. AI collects field mappings, schedules, conditions, expected output, failure behaviour, approval policy, and budget.
8. AI presents a plain-language plan for confirmation.
9. The workflow compiler creates a typed graph.
10. The user reviews the graph in the visual editor.
11. The user manually tests nodes or runs automatic step-through using test inputs.
12. The user selects an execution target: own cloud or platform-managed cloud.
13. The platform validates node/runtime compatibility, credentials, budgets, permissions, and resource limits.
14. The user confirms publish.
15. The platform creates an immutable version and deploys the required execution package.
16. The platform activates triggers and reports the live status.
17. The user monitors execution, usage, logs, and alerts.
18. Editing a live automation creates a new draft. The existing published version continues until the user publishes the new version.

---

## 7. AI planning and prompt-to-workflow pipeline

### 7.1 Requirement discovery

The AI must not assume missing information when it could change the workflow's behaviour. It should produce a structured checklist that may include:

- Desired outcome and success condition.
- Trigger type: webhook, schedule, app event, polling, or manual.
- Connected applications and exact accounts.
- Required OAuth scopes or API credentials.
- Input fields, output fields, and data mappings.
- Filters, branches, loops, and parallel paths.
- Time zones, schedules, and retry behaviour.
- Duplicate-event/idempotency requirements.
- Human approval requirements.
- Data retention and sensitive-data handling.
- Expected run volume and budget.
- Preferred deployment provider and runtime restrictions.

The AI should distinguish **required**, **optional**, and **recommended** information. It should show which items remain unresolved.

### 7.2 Plan before graph generation

The AI first produces a declarative plan. The user can correct it before graph generation. The plan contains the trigger, actions, conditions, data contracts, required connections, approval gates, and failure strategy.

### 7.3 Workflow Intermediate Representation (IR)

AI output must be structured JSON matching a versioned schema, not arbitrary code that is executed directly. The server validates the graph before saving it.

Suggested high-level shape:

```json
{
  "schemaVersion": "1.0",
  "workflowId": "server-assigned-id",
  "name": "New order processing",
  "trigger": { "nodeId": "trigger-1" },
  "nodes": [
    {
      "id": "trigger-1",
      "type": "app.event",
      "typeVersion": 1,
      "position": { "x": 100, "y": 100 },
      "config": {},
      "inputSchema": {},
      "outputSchema": {}
    }
  ],
  "edges": [],
  "settings": {
    "timezone": "UTC",
    "retryPolicy": {},
    "approvalPolicy": {},
    "budgetPolicy": {}
  }
}
```

This is a conceptual example, not a final production schema. IDs are assigned by the server. Node schemas and graph schema are versioned independently.

### 7.4 Graph validation

Validation includes:
- Every edge references an existing node and valid port.
- Required node inputs are mapped.
- Trigger paths are valid.
- Unintended cycles are rejected; loops must use explicit bounded loop nodes.
- Branches and parallel paths have valid semantics.
- Node versions are supported.
- Credentials exist and have sufficient scopes.
- Sensitive actions have the selected approval policy.
- Output/input types are compatible or explicitly converted.
- Resource, memory, execution-duration, and provider limits are respected.

### 7.5 AI model gateway

Expose OpenAI, Anthropic, and Gemini through a single internal interface. Support:
- Explicit model selection.
- Automatic model routing.
- Fallback to another configured provider on availability errors, when the user permits it.
- Per-workspace model preferences.
- Token and cost estimates.
- Usage caps for platform-funded tokens.
- BYOK for eligible paid users.

Automatic routing should consider capability, structured-output reliability, context requirements, latency, availability, and cost—not simply pick one provider permanently.

Model API keys must never be sent to the browser or stored in workflow graph JSON. BYOK credentials are encrypted and scoped to a workspace/user.

### 7.6 AI repair

When an execution fails, AI receives a redacted diagnostic package: error type, node configuration, sanitized input/output, provider response, and relevant execution context. It proposes a patch to the workflow graph. The user sees a before/after diff and must approve the patch. Applying a patch creates a new draft/version; it does not silently change a live workflow.

---

## 8. Visual editor and node system

### 8.1 Node categories

- Triggers: webhook, schedule, manual, app event, polling.
- Integrations: Gmail, Google Sheets, Slack, Discord, Notion, CRM, databases, storage, payments, developer tools.
- Logic: if/else, switch, loop, filter, merge, split, wait, delay, approval.
- Data: map, transform, parse, format, CSV/JSON, file, database query.
- AI: model call, structured extraction, classification, summarization, agent/tool loop.
- Code: JavaScript/TypeScript and Python.
- Browser: navigate, click, fill, extract, wait, screenshot—only through isolated browser runtime.
- Platform: webhook response, notification, error handler, sub-workflow.
- Future specialized nodes: desktop agent and IoT/MQTT.

### 8.2 Node SDK contract

Each node definition should contain:
- Stable node type and type version.
- Display name, icon, category, and description.
- Input and output JSON schemas.
- Configuration schema and UI form metadata.
- Required credentials and scopes.
- Supported trigger modes.
- Runtime requirements and provider compatibility metadata.
- Test-data generator/sample fixtures where possible.
- Execute handler reference; no arbitrary AI-selected package imports.
- Retry/idempotency characteristics.
- Data sensitivity classification and logging redaction rules.

### 8.3 Testing modes

- **Configuration validation:** no external side effect; checks required fields and connections.
- **Mock test:** uses sample inputs and mocked downstream actions.
- **Live node test:** calls the real connected service. The UI must warn when the action can create a real side effect.
- **Automatic step-through:** executes nodes in graph order and displays each result.
- **Full workflow test:** uses a test trigger or safe test event.

A test run must be clearly labelled as mock or live. Test mode must not accidentally send real messages, create payments, delete records, or publish content without explicit user confirmation.

### 8.4 Editor design

- Monochrome palette, clear typography, clear ports, simple node shapes, consistent spacing.
- Use small semantic status indicators for success, running, waiting, warning, and failure.
- Node selection opens a right-side settings/test panel.
- Searchable node drawer and keyboard shortcuts.
- Undo/redo and autosave.
- Minimap and fit-to-screen for large graphs.
- Warnings on unsaved changes and graph/schema migration.
- Support desktop, tablet, and mobile gestures; mobile canvas can use touch-friendly panels and a WebView editor.

---

## 9. Execution and orchestration architecture

### 9.1 Trigger intake

Trigger sources:
- Platform webhook gateway.
- Scheduler for cron/time-based triggers.
- Connected-app webhooks.
- Polling workers when a provider has no webhook.
- Manual run API/UI.
- Future device gateway for IoT.

Webhook intake must verify signatures where provided, enforce payload limits, reject replayed events where applicable, normalize headers/payloads, and enqueue the event.

### 9.2 Run lifecycle

Suggested run states:

`queued → validating → running → waiting → approval_required → running → succeeded`

Alternative terminal or control states:

`failed`, `cancelled`, `paused`, `budget_paused`, `timed_out`, `partially_succeeded`.

Each node step has its own state: `pending`, `running`, `waiting`, `retrying`, `succeeded`, `failed`, `skipped`, `approval_required`, `cancelled`.

### 9.3 Durable orchestration

Use Inngest for the first implementation behind a platform-owned `WorkflowOrchestrator` interface. The interpreter should execute the graph as durable steps, saving successful node outputs so a later retry does not unnecessarily rerun completed steps. Waits should suspend without holding a compute worker. Apply concurrency controls and per-tenant limits.

Evaluate Temporal later if the platform needs greater control over orchestration hosting, complex long-lived state, or self-managed infrastructure. Avoid writing a home-grown distributed workflow scheduler as the first version.

### 9.4 At-least-once execution and idempotency

Do not promise exactly-once side effects across arbitrary third-party APIs. Events and steps may be delivered more than once. Use idempotency keys and deduplication, for example:

`workspace_id + workflow_version_id + trigger_event_id + node_id + logical_attempt`

Use a provider's idempotency key when supported. For actions that cannot be made idempotent, show duplicate-execution risk and add an approval or explicit retry confirmation where appropriate.

### 9.5 Worker pools

Separate worker types:
- Standard Node.js connector/action workers.
- Python workers for supported packages.
- Isolated custom-code sandboxes.
- Browser automation workers.
- Future desktop relay and IoT/device workers.

The API process must never execute arbitrary user code in-process.

### 9.6 Backpressure and fairness

- Per-workspace concurrency limits.
- Per-provider and per-connector rate limits.
- Queue depth limits and admission control.
- Retry backoff with jitter.
- Circuit breakers for failing provider APIs.
- Fair scheduling so one large tenant cannot starve others.
- Maximum node count, loop count, and agent tool-call count by plan.

---

## 10. Cloud deployment architecture

### 10.1 Common deployment interface

Every provider adapter implements a common contract:

- `connectAccount()` / `validateConnection()`
- `inspectCapabilities()`
- `estimateResources()`
- `buildArtifact()`
- `deployArtifact()`
- `getDeploymentStatus()`
- `updateDeployment()`
- `rollbackDeployment()`
- `deleteDeployment()`
- `writeSecrets()` / `rotateSecrets()` where supported
- `invoke()` / `verifyCallback()`

The control plane should not contain provider-specific deployment logic. It calls the adapter interface.

### 10.2 Customer-owned cloud

Connection process:
1. User chooses a provider.
2. UI explains what permissions are required and why.
3. User authorizes through OAuth where available, or creates a restricted provider token/role using guided instructions.
4. Platform validates access and discovers supported projects/accounts/regions.
5. User selects the target.
6. Platform runs a capability check and estimates deployment cost/limits.
7. Platform deploys a small test function or validates the target without publishing the live workflow.
8. User reviews the compatibility report and confirms deployment.

Use least privilege. Store provider credentials encrypted, restrict access to deployment services, rotate/revoke on disconnect, and audit every deployment action. For AWS, prefer a cross-account role with an external ID and temporary credentials rather than asking users to paste long-lived root credentials. For Cloudflare, use narrowly scoped API tokens. For Vercel, use an access token restricted to the target team/project where practical.

### 10.3 Provider-specific suitability

| Provider | Suitable workloads | Important constraints |
|---|---|---|
| Vercel Functions | Stateless Node/Python actions, API tasks, moderate-duration work | Plan/runtime duration limits; not a permanent worker or desktop runtime. June 2026 Vercel announcement describes up to 30-minute Node/Python functions for Pro/Enterprise, with durations above 800 seconds in beta. |
| Cloudflare Workers / Workers for Platforms | Edge/API functions and isolated customer code, especially JS/TS | CPU and package/runtime limits still apply. Python Workers use Pyodide and not every native Python package is supported. Workflows can wait for long wall-clock periods, but step CPU limits remain. |
| AWS Lambda | Stateless Node/Python function execution | Maximum timeout is 30 minutes for normal Lambda functions. Keep durable orchestration in the platform, as requested. |
| Managed Cloud | Long-running containers, broader Python packages, browser sessions, larger jobs | Platform pays and meters execution cost; isolate each run and scale workers based on queue depth. |

Cloudflare Workers for Platforms is particularly relevant to a platform that deploys user-generated code into isolated per-user Workers. Its documentation describes dispatch namespaces and isolation for platform customers. This does not mean every Python package or workload will work there.

### 10.4 Managed cloud design

Managed Cloud uses the Automatic Hybrid model: a shared worker pool is the default for eligible standard connector nodes; dedicated worker pools/instances are assigned when resource demand, sustained concurrency, customer selection, or isolation requirements justify them. The scheduler reserves per-run CPU, memory, time, storage, concurrency, and spend limits. Untrusted custom code and browser workloads require a stronger per-run sandbox even when placed on a dedicated host. Long waits are persisted by the orchestrator rather than keeping a worker allocated. See Section 27 for the authoritative resource-allocation, isolation, scaling, and billing design.

### 10.5 Browser, desktop, and IoT limitations

- **Browser automation:** Can run in a managed browser worker or a compatible container. It needs browser binaries, storage controls, session isolation, and strong network restrictions. Do not assume every serverless function is a suitable browser runtime.
- **Desktop automation:** A cloud function cannot directly control a user's local desktop. This requires a signed local relay agent installed on the user's computer, or a managed virtual desktop. Treat it as a separate later product capability.
- **IoT automation:** Requires a device identity system, secure MQTT/event gateway or another device protocol adapter, connection lifecycle, and device-specific security. It is not just another HTTP function node.

### 10.6 Publishing and updates

- Save current edits as a draft.
- Compile and validate the draft.
- Create an immutable workflow version.
- Build an artifact from that exact version.
- Deploy to staging/test where supported.
- Verify deployment health.
- Activate the version and triggers.
- Keep the prior version available for rollback.
- On rollback, reactivate a previous immutable version rather than mutating history.

---

## 11. Integration strategy — recommendation for Q47

### Recommended choice: internal Connector SDK + selective integration provider adapters

Do not build hundreds of connectors from scratch before launch, and do not make the entire platform permanently dependent on one external connector vendor.

Build an internal SDK that defines a standard connector contract. Then use two sources of integration coverage:

1. **Native connectors** for important/high-volume apps where performance, execution location, and control matter.
2. **External integration providers** for breadth and OAuth/token lifecycle where they reduce implementation effort.

A provider such as Composio can help with broad toolkits and per-user connected-account management. A provider such as Nango can help with OAuth/API connection management and integration lifecycle. Evaluate which provider's deployment and credential custody model best fits each workflow. Do not imply that an integration action ran inside a customer's cloud if the vendor actually executed the action in its own infrastructure.

For own-cloud deployments, the platform must clearly disclose whether the connector action executes:
- directly in the customer's cloud runtime,
- in the platform-managed runtime, or
- through a third-party managed connector service.

The user should not be misled by the selected compute provider. The execution trace should show the actual location for every step.

### Suggested first connector catalogue

Start with a focused set based on common use cases:
- Gmail, Google Sheets, Google Drive, Google Calendar.
- Slack, Discord, Microsoft Teams.
- Notion.
- HubSpot.
- GitHub.
- PostgreSQL and generic HTTP/API.
- Webhooks.
- Stripe or another payment provider once merchant and country eligibility is verified.

Then add Microsoft 365, Salesforce, Shopify, cloud storage, analytics, project management, and other apps based on observed demand. The generic HTTP node is important but must support safe authentication, allowed hosts, rate limits, and secret redaction.

### Connector SDK definition

Each connector exposes:
- Provider and app metadata.
- Auth scheme and required scopes.
- Trigger definitions.
- Action definitions.
- Input/output schemas.
- Rate limits and retry classification.
- Webhook verification rules.
- Idempotency capabilities.
- Credential reference (never the raw secret in a graph).
- Supported execution locations.

---

## 12. Credential and secret management

### Recommendation

Use an encrypted credential vault with a provider abstraction. Do not store raw credentials in workflow JSON, AI prompts, logs, browser state, or client-side storage.

For the MVP:
- OAuth/API secrets are stored encrypted at rest.
- Encryption keys are held in a managed key service or secrets manager, separate from the application database.
- The API returns only connection status and masked metadata.
- Workers receive short-lived, scoped credential material through a secure broker immediately before execution.
- Secrets are redacted from errors and telemetry.
- Revoke and reconnect flows are available.

Later, allow paid customers to use their own secret manager (AWS Secrets Manager, Cloudflare secrets/bindings, or another supported provider) for compatible deployments. This requires a distinct setup and permission model.

---

## 13. Team, permissions, and approvals

### Default workspace roles

- **Owner:** Full workspace ownership, billing, provider connections, members, and deletion.
- **Admin:** Workspace configuration, members, connectors, and workflows, except protected ownership/billing operations.
- **Builder:** Create/edit workflows, templates, and tests; cannot necessarily publish.
- **Operator:** Run, pause, resume, and monitor permitted workflows.
- **Approver:** Approve configured actions and execution gates.
- **Viewer:** Read-only access to workflows and run history.
- **Billing manager:** Budgets, payment methods, usage, and invoices.

Allow custom roles assembled from granular permissions, for example:
- `workflow.create`, `workflow.edit`, `workflow.delete`
- `workflow.test`, `workflow.publish`, `workflow.rollback`
- `run.execute`, `run.cancel`, `run.pause`, `run.resume`
- `secret.connect`, `secret.revoke`, `cloud.connect`
- `approval.review`
- `team.manage`, `role.manage`, `billing.manage`

Authorization must be enforced by the backend, not only by hiding UI controls.

### Workflow-level approval policy

The user configures a policy for each workflow. It may require approval for selected action types or selected nodes. Examples include sending external messages, deleting records, publishing public content, changing infrastructure, or performing high-impact account actions.

An approval request stores the requested action, sanitized details, requester, approver policy, expiry, and final decision. The workflow waits durably until approved, rejected, or expired.

---

## 14. Security architecture

1. **Tenant isolation:** Every tenant-owned record has a workspace/tenant identifier. PostgreSQL RLS policies are tested for read and write isolation.
2. **RBAC:** Permission checks in every API/service action.
3. **Secrets:** Encrypted at rest, least privilege, short-lived delivery to workers, no raw secrets in logs or prompts.
4. **Sandboxing:** User-generated code is never executed in the API process. Use isolated workers or microVM/container sandboxes with CPU, memory, time, filesystem, and network limits.
5. **Network controls:** Egress allowlists where practical, block private metadata/link-local ranges unless explicitly required by a safe connector, and defend against SSRF.
6. **Prompt-injection resilience:** Treat external emails, documents, web pages, and tool results as untrusted data. They must not override system rules or gain permissions. Tool access is determined by server-side allowlists and user consent.
7. **Approval controls:** High-impact actions can require explicit approval.
8. **Audit:** Record who connected a service, changed a workflow, published, executed, approved, paused, resumed, or modified budgets.
9. **Abuse controls:** Rate limits, quotas, execution caps, abuse monitoring, and emergency kill switches.
10. **Data protection:** Redact secrets and unnecessary personal data from logs; separate workflow config from execution payload storage.

Sandboxing is a core requirement, not a later optimization. A workflow created from a prompt must never be trusted merely because the AI generated it.

---

## 15. Database architecture

Use PostgreSQL as the source of truth. Store workflow node/edge graphs as versioned JSONB documents, while storing important searchable entities and execution records in relational tables. This provides flexible graph documents without turning the whole database into unstructured JSON.

### Main tables / entities

**Identity and tenancy**
- `users`
- `workspaces`
- `workspace_members`
- `workspace_invitations`
- `roles`
- `role_permissions`
- `member_role_assignments`

**AI creation**
- `prompt_sessions`
- `prompt_messages`
- `requirement_checklists`
- `ai_provider_connections`
- `ai_model_preferences`
- `ai_usage_ledger`

**Workflows**
- `workflows`
- `workflow_versions`
- `workflow_templates`
- `node_catalog_versions`
- `workflow_drafts`

`workflow_versions.graph_json` stores the immutable node/edge definition and its schema version. Publish never modifies an existing version.

**Integrations and credentials**
- `connector_catalog`
- `connector_versions`
- `workspace_connections`
- `connection_scopes`
- `secret_references`
- `oauth_states`

Raw credentials should live in the vault, not in ordinary queryable workflow tables.

**Cloud and deployment**
- `cloud_provider_accounts`
- `cloud_provider_permissions`
- `deployments`
- `deployment_versions`
- `deployment_artifacts`
- `deployment_capability_reports`

**Triggers and events**
- `trigger_definitions`
- `webhook_endpoints`
- `schedules`
- `incoming_events`
- `event_deduplication_keys`

**Execution and monitoring**
- `execution_runs`
- `execution_steps`
- `execution_logs`
- `execution_artifacts`
- `approval_requests`
- `execution_retries`

**Billing and usage**
- `usage_events`
- `usage_aggregates`
- `workspace_budgets`
- `automation_budgets`
- `credit_ledger`
- `payment_customers`
- `invoices`

**Operations**
- `notifications`
- `audit_logs`
- `data_retention_policies`
- `workspace_region_preferences`

### Tenant rules

- Include `workspace_id` on workspace-owned rows.
- Use composite indexes beginning with `workspace_id` for common tenant queries.
- Enforce RLS for client-accessible tables.
- Use server-only privileged database credentials for internal services; never expose them in a client bundle.
- Test cross-workspace read, update, insert, and delete denial in automated database tests.

---

## 16. API surface

Use versioned REST APIs and publish an OpenAPI contract.

### AI builder
- `POST /v1/ai/sessions`
- `POST /v1/ai/sessions/{id}/messages`
- `GET /v1/ai/sessions/{id}/requirements`
- `POST /v1/ai/sessions/{id}/generate-plan`
- `POST /v1/ai/sessions/{id}/generate-workflow`
- `POST /v1/ai/sessions/{id}/suggest-fix`
- `POST /v1/ai/sessions/{id}/apply-fix`

### Workflows
- `GET /v1/workflows`
- `POST /v1/workflows`
- `GET /v1/workflows/{id}`
- `PATCH /v1/workflows/{id}/draft`
- `POST /v1/workflows/{id}/validate`
- `POST /v1/workflows/{id}/versions`
- `GET /v1/workflows/{id}/versions`
- `POST /v1/workflows/{id}/rollback`

### Tests and execution
- `POST /v1/workflows/{id}/nodes/{nodeId}/test`
- `POST /v1/workflows/{id}/test`
- `POST /v1/workflows/{id}/runs`
- `GET /v1/runs/{id}`
- `GET /v1/runs/{id}/events`
- `POST /v1/runs/{id}/cancel`
- `POST /v1/runs/{id}/retry`
- `POST /v1/runs/{id}/approve`
- `POST /v1/runs/{id}/reject`

### Connectors and cloud
- `GET /v1/connectors`
- `POST /v1/connections/{provider}/start`
- `GET /v1/connections/{provider}/callback`
- `POST /v1/connections/{id}/test`
- `DELETE /v1/connections/{id}`
- `POST /v1/cloud/{provider}/connect`
- `POST /v1/cloud/{provider}/validate`
- `GET /v1/cloud/{provider}/capabilities`
- `POST /v1/deployments`
- `GET /v1/deployments/{id}`
- `POST /v1/deployments/{id}/rollback`

### Budgets and administration
- `GET /v1/usage`
- `GET /v1/budgets`
- `PUT /v1/budgets/workspace`
- `PUT /v1/budgets/automations/{id}`
- `POST /v1/billing/top-up`
- `GET /v1/audit-logs`
- `POST /v1/workspaces/{id}/members/invite`
- `PUT /v1/workspaces/{id}/members/{memberId}/roles`

The webhook gateway uses separate signed endpoints and does not expose internal run-control APIs.

---

## 17. Billing and cost controls

### 17.1 Meter actual usage

Track usage events at the time they occur. At minimum:
- Active CPU milliseconds.
- Allocated memory × execution duration.
- Function invocation count.
- Sandbox/container runtime seconds.
- Browser session seconds.
- Storage and data transfer.
- Orchestration execution/step usage.
- AI input and output tokens by model.
- Connector actions and third-party integration charges.

The billing system should version its unit prices and retain the price version used for each ledger event.

### 17.2 Own-cloud billing

No platform execution-hosting charge for compute performed in a customer's own cloud. The customer pays the cloud provider directly.

Clearly disclose separate platform charges if applicable, such as subscription, AI tokens consumed using platform keys, premium connector services, or orchestration/monitoring features. If the user uses BYOK and their own cloud, those costs should be separated from platform-funded services.

### 17.3 Managed-cloud billing

Use customer-friendly credits backed by a precise internal metering ledger. Shared-pool usage is charged against metered compute and platform-service usage. Dedicated capacity also includes a transparent reserved-capacity charge because the platform is holding resources for that workspace even when they are idle. Before publishing, show an estimate; after execution, reconcile against actual usage. See Section 27 for the complete hybrid billing model.

### 17.4 Budget enforcement

Each workspace and automation has a monthly budget. Implement:
1. Estimate/reserve budget before starting new runs.
2. Meter usage during execution.
3. Notify the user at configurable warning thresholds.
4. At the hard limit, stop admitting new runs and mark the automation/workspace `budget_paused`.
5. Allow in-flight tasks to reach a safe checkpoint or bounded completion; do not abruptly kill work in a way that corrupts data.
6. Alert the owner and billing manager.
7. After top-up, require a manual resume action.

Because usage aggregation may be delayed, use a conservative reserve buffer and enforce per-run maximum cost/time.

---

## 18. Versioning, publishing, rollback, and retention

### Versioning
- Every edit modifies a draft, not a published immutable version.
- Every successful publish creates a new immutable version.
- Store graph schema version, node versions, connector versions, and deployment artifact hash.
- Keep a version history and show a graph diff.
- Rollback reactivates a previous version after compatibility validation.
- Existing running executions continue on the version with which they started unless the user explicitly cancels or migrates them.

### Recommended retention defaults

- Workflow definitions and published version metadata: retain until the user deletes the workflow/workspace, subject to legal deletion requirements.
- Execution status/history: 30 days by default.
- Detailed inputs/outputs and large logs: 7 days by default, with sensitive values redacted.
- Paid plans: configurable retention choices such as 7, 30, or 90 days.
- Large artifacts: explicit TTL and size limits.

Paid regional storage can be added, but region selection must cover the relevant database, object storage, logs, and execution workers. Third-party AI and connector providers may process data outside the selected region; disclose those data flows rather than promising total residency.

---

## 19. Monitoring, alerts, and operations

### User-facing monitoring
- Live run state.
- Trigger received and timestamp.
- Node timeline and individual durations.
- Sanitized inputs/outputs.
- Error summary and retry history.
- Resource usage and cost.
- Deployment health.
- Pause/resume/cancel controls.

### Alerts
- Workflow failed.
- Repeated retries or provider outage.
- Cloud deployment failed.
- Credential expired or revoked.
- Budget warning reached.
- Budget cap reached and automation paused.
- Approval required or expired.
- Provider compatibility or quota issue.

Channels can include in-app notifications and email initially; add chat channels based on demand.

### Internal observability
- Correlation ID across trigger → workflow run → node → worker → provider call.
- OpenTelemetry traces.
- Metrics for queue delay, run duration, retry rate, failure rate, provider error rate, sandbox startup time, cost, and budget pauses.
- Structured logs with redaction.
- Operational alerts for platform workers, database, queues, and deployment adapters.

---

## 20. Recommended integration and template priorities

Build templates around complete practical outcomes rather than isolated nodes. Suggested launch templates:
- New Gmail message → classify → save to Google Sheets → notify Slack.
- Form submission → validate → CRM contact creation → team notification.
- New GitHub issue → summarize → assign/label → notify developer channel.
- Scheduled report → query database → summarize → email report.
- New website webhook → transform data → call external API → store result.
- Customer support ticket → classify → draft response → human approval → send.

Each template must list required connections, scopes, expected data, possible side effects, and estimated platform usage. Users clone and customize; templates are not automatically published.

---

## 21. MVP and phased rollout

### Phase 0 — Foundation
- Monorepo, CI/CD, environments, design system.
- Authentication, workspace, membership, and RLS.
- PostgreSQL schema and API contracts.
- Node catalogue contract and workflow IR.
- Model Gateway for OpenAI, Anthropic, and Gemini.
- Basic audit and telemetry.

### Phase 1 — Core product MVP
- Responsive web app.
- Prompt-to-requirements conversation.
- Initial workflow graph generation.
- Visual editor with edit/add/delete/reconnect.
- TypeScript integration/action nodes.
- Webhook, schedule, and manual triggers.
- Mock and live node tests.
- Full workflow test.
- Immutable versions and rollback.
- Managed-cloud Node.js execution in the shared worker pool, with scheduler and metering foundations for later dedicated capacity. Keep arbitrary user code out of the shared pool until a stronger sandbox runtime is integrated.
- Execution logs, errors, in-app/email alerts.
- Per-workflow and per-workspace budgets.
- Platform templates.

Do not advertise every possible automation category in the MVP. Make the core path reliable first.

### Phase 2 — Own-cloud deployment
- Vercel account connection and deployment adapter.
- Cloudflare account connection and Workers adapter.
- AWS account connection and Lambda adapter.
- Runtime compatibility checker.
- Guided setup and least-privilege permission validation.
- Customer-cloud usage attribution clearly marked as direct provider billing.
- Safe rollback and deployment health checks.

The provider adapters can be designed from day one, but should be released and supported progressively. “All providers from day one” is not compatible with a very small budget unless the first release is deliberately limited to simple function nodes and substantial testing is deferred—which is not recommended.

### Phase 3 — Broader automation capabilities
- Python runtime with package allowlists.
- Browser automation through isolated browser workers.
- More connectors and webhook subscriptions.
- AI agents with bounded tool loops, scoped memory, token budgets, and user-configured approval policy.
- Reusable sub-workflows and advanced parallel/loop logic.
- More detailed cost prediction.

### Phase 4 — Mobile and specialized workloads
- Android/iOS apps using Expo.
- Shared editor WebView and native monitoring/notification screens.
- Desktop relay agent for local desktop automation.
- IoT gateway and MQTT/device support.
- Paid data-region/retention controls and stronger enterprise isolation.
- Dedicated worker pools and enterprise SSO where demand justifies them.

Mobile app development can proceed in parallel at the shell/navigation level, but a full-featured graph editor should reuse the authoritative web editor first. Desktop and IoT are distinct runtime products, not just extra nodes; they require dedicated security and deployment designs.

### Phase 5 — Scale and enterprise
- Evaluate Temporal or a self-managed orchestrator if product scale or control requirements justify it.
- Regional control-plane services and data-residency deployments.
- Dedicated tenant execution pools.
- Advanced SSO, audit export, organization policies, and service-level objectives.
- Load-shedding, disaster recovery, and multi-region resilience.

---

## 22. Launch strategy and scale expectations

Although the long-term audience is broad, begin with a private beta focused on a manageable set of workflows and connectors. Measure:
- Prompt-to-valid-workflow completion rate.
- Percentage of users who connect required apps successfully.
- Node test success rate.
- Publish success rate by provider.
- Workflow run success/failure rate.
- Median time to first successful run.
- Cost per successful run.
- Repeat usage and active workflows per workspace.

Then expand the connector catalogue and provider matrix based on actual use rather than assumptions. Design stateless API services and horizontally scalable workers, but do not split everything into microservices initially. A modular monolith control plane plus separately scalable worker/orchestration processes is the better early balance.

---

## 23. Key risks and mitigations

| Risk | Mitigation |
|---|---|
| AI creates invalid or incomplete graphs | Typed IR, requirement checklist, schema validation, graph validator, plan preview |
| AI-generated code is unsafe | Sandboxing, resource/network limits, no execution in API process, explicit review |
| Duplicate side effects after retries | Idempotency keys, deduplication, retry classification, approval for non-idempotent actions |
| Cloud runtimes differ | Capability matrix and publish-time compatibility checker |
| Cloud tokens are compromised | Least privilege, encrypted vault, short-lived access, revocation, audit |
| Runaway costs | Per-run caps, workspace/automation budgets, reservation buffer, hard pause and alerts |
| Integration vendor lock-in | Internal connector contract and provider adapters |
| Long-running tasks exceed function limits | Durable waits in orchestrator; containers/sandboxes for bounded heavy tasks |
| Mobile graph editing is awkward | Reuse the web editor in native WebView first; test usability before native rewrite |
| Desktop/IoT expectations exceed serverless design | Separate local relay and device gateway phases |
| Under-$100 budget cannot support launch load | Prototype on free tiers, restrict beta, meter every resource, scale spend with usage |

---

## 24. Definition of done for the first production-ready release

The first public-capable release should not be considered complete until:

1. A user can describe an automation and the AI collects missing requirements.
2. The AI can request and verify the necessary app connections.
3. The platform produces a valid graph with a stable schema version.
4. The editor supports complete node and edge editing.
5. Each node can be configured and tested independently using mock or live mode.
6. Whole-workflow test and execution history work reliably.
7. Publishing creates an immutable version and reports precise compatibility failures.
8. At least the managed runtime and the first supported own-cloud adapter can deploy and execute tested workflows.
9. The orchestrator preserves step progress and recovers from transient failures.
10. Failed executions generate actionable, redacted diagnostics and AI repair suggestions.
11. Applying an AI fix requires user approval and creates a new draft.
12. Team permissions are enforced server-side.
13. Secrets do not appear in graph JSON, prompts, client responses, or logs.
14. Per-automation and workspace budget caps pause new runs and notify users.
15. Rollback restores a previous immutable version.
16. Tenant-isolation, sandbox, provider-adapter, and failure-recovery tests pass.
17. Usage reports distinguish platform-managed compute from customer-cloud execution.

---

## 25. Open assumptions to validate during implementation

These are not blocking product questions; they are implementation defaults to verify with prototypes:

- The under-$100 budget applies to initial development/testing, not ongoing production operations.
- A workspace is the primary tenant and billing boundary.
- The platform stores encrypted connection credentials initially; customer-managed secret stores are a later option.
- Own-cloud execution does not mean every third-party connector vendor call physically runs inside the customer's account. Each action must disclose its execution location.
- The web editor is the canonical editor; native apps initially embed it for full parity.
- Vercel, Cloudflare, AWS, and managed cloud are target deployment options, but provider support should be released progressively after compatibility testing.
- Desktop and IoT are future specialized runtimes.
- Payment processor choice requires checking business/entity eligibility and the intended countries before implementation.
- Pricing rates, free token allowance, and resource multipliers must be defined after measuring representative workloads.

---

## 26. Official technical references

- Next.js deployment options: https://nextjs.org/docs/app/getting-started/deploying
- Vercel Functions limitations: https://vercel.com/docs/functions/limitations
- Vercel 30-minute Functions announcement (June 15, 2026): https://vercel.com/changelog/vercel-functions-can-now-run-up-to-30-minutes
- Vercel REST API: https://vercel.com/docs/rest-api
- Cloudflare Workers limits: https://developers.cloudflare.com/workers/platform/limits/
- Cloudflare Python Workers packages: https://developers.cloudflare.com/workers/languages/python/packages/
- Cloudflare Workers for Platforms: https://developers.cloudflare.com/cloudflare-for-platforms/workers-for-platforms/
- AWS Lambda timeout: https://docs.aws.amazon.com/lambda/latest/dg/configuration-timeout.html
- AWS Step Functions workflow types: https://docs.aws.amazon.com/step-functions/latest/dg/welcome.html
- Temporal durable execution: https://docs.temporal.io/durable-execution
- Inngest documentation: https://www.inngest.com/docs
- Inngest pricing: https://www.inngest.com/pricing
- Nango pricing and capabilities: https://nango.dev/pricing/
- Composio authentication: https://docs.composio.dev/docs/authentication
- Expo Router: https://docs.expo.dev/router/introduction/
- Expo React Native WebView: https://docs.expo.dev/versions/latest/sdk/webview/
- Supabase Row Level Security: https://supabase.com/docs/guides/database/postgres/row-level-security
- PostgreSQL JSON types: https://www.postgresql.org/docs/current/datatype-json.html

---

## Final recommendation

Build the product around a provider-neutral workflow graph and a central control plane. Start with TypeScript, PostgreSQL, a typed node SDK, a visual editor, AI requirement discovery, durable orchestration, and one managed execution runtime. Add own-cloud adapters progressively behind a common interface. Keep Python, browser automation, desktop automation, and IoT as isolated runtime capabilities, not unrestricted features inside the web API.

This design preserves the user's choice of cloud without making workflow state, billing, and reliability depend on any one provider. It also gives the product a path from a small prototype to a much larger multi-tenant platform without requiring a microservices rewrite at the beginning.


---

## 27. Confirmed Managed Cloud architecture — Automatic Hybrid

**Decision status:** Confirmed by the product owner. This section is authoritative and supersedes any earlier generic statement that treats Managed Cloud as a single shared pool only.

### 27.1 Product behaviour

Managed Cloud offers one simple customer-facing choice: **Automatic (recommended)**. Behind that choice, the platform's placement scheduler decides whether an eligible run should execute on shared capacity or dedicated capacity, based on workload requirements, the customer's plan, isolation policy, available capacity, and the customer's saved preferences.

The user may also be offered explicit choices where their plan supports them:
- **Shared managed capacity:** lower-cost pooled execution for standard supported workflows.
- **Dedicated managed capacity:** reserved worker capacity for sustained usage, predictable resource availability, or stronger workspace-level separation.
- **Special sandbox execution:** a required execution boundary for arbitrary custom code, untrusted packages, or browser workloads. This is a security/runtime class, not merely a more expensive VPS size.

The platform must explain the recommended placement and estimated cost before the user confirms a change that increases charges. It must never silently move a run to a more expensive pool or to a different provider. Automatic placement may move a workflow between shared and dedicated capacity only within the customer's consented policy and budget.

### 27.2 Control plane and managed execution plane

The control plane stays with the platform and remains the source of truth for users, workspaces, workflow versions, triggers, orchestration state, approvals, schedules, budgets, billing, deployments, and monitoring.

The managed execution plane is operated by the platform. Initially, Hostinger VPS can be evaluated as the compute host for standard Docker-based Node.js workers. The infrastructure layer must be provider-neutral so that another VPS/container provider can be added without changing workflow definitions or the user experience.

```text
                         PLATFORM CONTROL PLANE
  AI Builder | Workflow Registry | Orchestrator | Scheduler | Budgets
             | Secrets Broker | Telemetry Ingest | Billing Ledger
                                  |
                        Placement / Admission API
                                  |
                 +----------------+----------------+
                 |                                 |
          SHARED MANAGED POOL              DEDICATED CAPACITY
       Eligible standard workflows       Reserved workspace workers
       Ephemeral bounded run contexts     Higher sustained demand / plan
                 |                                 |
                 +----------------+----------------+
                                  |
                       Telemetry + run results
                                  |
                      USER'S PLATFORM DASHBOARD
```

Customer-owned cloud remains a separate execution lane. It reports telemetry to the same control plane, but customer-cloud compute is billed by the customer's provider. Platform fees for orchestration, monitoring, AI, retention, and other separately disclosed features may still apply.

### 27.3 Workload classification and resource allocation

Every workflow version receives a resource profile during validation. The AI may recommend a profile, but the server-side validator and scheduler determine the enforceable limits. AI estimates are advisory and must never override server-side quotas.

The initial workload classes are:

| Class | Typical workload | Placement | Allocation policy |
|---|---|---|---|
| Standard | Gmail/Sheets/Slack/API connector actions, short transformations, webhook handling | Shared pool by default | Small bounded CPU/memory/time allocation per run; fair per-workspace concurrency limits |
| Sustained | High-volume triggers, frequent schedules, longer multi-step jobs, consistent concurrent runs | Dedicated capacity when thresholds or plan require it | Reserved worker slots and workspace-level concurrency allocation |
| Resource-heavy | Larger data transforms, supported long-running tasks, high memory or CPU requirements | Dedicated capacity or an explicitly approved specialized runtime | Explicit CPU, memory, wall-clock, temporary-disk, and maximum-cost limits |
| Untrusted code | Customer-supplied code, arbitrary dependencies, AI-generated custom scripts | Per-run microVM/managed sandbox; can be hosted on shared or dedicated physical capacity | Strong isolation, no host access, strict network and resource controls |
| Browser | Browser sessions, page automation, file downloads/uploads | Isolated browser worker/sandbox | Separate browser-session quota, time cap, storage cap, and network policy |
| Long wait | Wait for a time, webhook, event, or human approval | Orchestrator state; no worker held while waiting | Persist state and release compute until resumption |

Each run receives a server-enforced resource envelope. At minimum it defines:
- CPU quota and maximum CPU time.
- Memory ceiling.
- Wall-clock deadline and cancellation behaviour.
- Temporary filesystem size and cleanup policy.
- Network egress policy and data-transfer ceiling where measurable.
- Maximum parallel nodes and per-workspace concurrent runs.
- Maximum loop/agent-tool iterations.
- Maximum spend for the run.

Do not hard-code one global CPU/RAM number for every node. Store runtime-class defaults in configuration, benchmark representative workflows, and set initial caps per worker image and VPS size. The editor should show the estimated class and the enforced limits before publishing.

### 27.4 Placement policy: when shared versus dedicated

The placement scheduler evaluates the following signals:
1. Customer's explicit selection or saved preference.
2. Whether the workflow contains nodes supported by the target runtime.
3. Required isolation level and data-handling policy.
4. Estimated CPU, memory, duration, temporary storage, and network needs.
5. Expected concurrency and recent sustained queue demand.
6. Customer plan, reserved capacity, and budget remaining.
7. Shared-pool health and available worker slots.

Recommended decision order:
- Run eligible standard workloads in the shared pool by default.
- Place workloads in dedicated capacity when the customer selected it, their plan includes it, or measured sustained demand meets an operator-configured threshold.
- Route custom code and browser tasks only to an approved sandbox runtime. A dedicated VPS alone does not make arbitrary code safe.
- If the required pool is unavailable, queue the run, ask the customer to approve a compatible alternative, or fail with a clear capacity message. Do not silently spill into a more expensive pool or another cloud provider.
- Keep long waits in the orchestrator so they do not occupy a worker or consume reserved compute unnecessarily.

For the first release, allow automatic placement between already-provisioned shared and dedicated worker pools. Do not promise immediate dedicated VPS creation from a user click until provider provisioning, billing, networking, and bootstrap have been proven end-to-end.

### 27.5 Isolation and security boundaries

Isolation is layered. A shared VPS may host multiple trusted first-party connector workers, but it must not execute arbitrary customer code directly in the host process.

Required controls:
- Every task runs in a bounded, short-lived execution context. Use separate process/container boundaries and OS resource controls for trusted connector workloads.
- Arbitrary customer code, user-supplied packages, and browser sessions run in a stronger sandbox/microVM or a vetted external sandbox service. Do not mount the Docker socket or expose host credentials.
- Apply CPU, memory, process-count, wall-time, and temporary-storage limits.
- Use an ephemeral filesystem by default. Persist only approved artifacts to object storage under a workspace-scoped key.
- Inject credentials just-in-time through a secrets broker; use short-lived/scoped material where supported. Never place raw secrets in workflow JSON, environment dumps, logs, prompts, or artifacts.
- Restrict outbound network access where practical. Block access to private/internal address ranges and cloud metadata endpoints unless an explicitly approved connector requires a controlled path.
- Keep customer namespaces, run IDs, log streams, artifacts, and billing events separate. Enforce authorization on the server and database layer.
- Remove the execution context after completion, failure, timeout, or cancellation; retain only the redacted logs and artifacts allowed by the retention policy.
- Treat telemetry as data, not as a control channel. A worker must not be able to issue privileged deployment, billing, or account-management commands merely by sending a log event.

A dedicated VPS increases resource separation and reduces noisy-neighbour risk, but it is not a substitute for per-run sandboxing when running untrusted code.

### 27.6 Shared-pool scaling

The shared pool scales horizontally by adding worker hosts to a provider-neutral worker fleet. The scheduler should watch:
- Queue depth and oldest-job wait time.
- Worker CPU and memory saturation.
- Active slots and per-tenant concurrency.
- Run duration and timeout rates.
- Error/restart rate and worker heartbeat health.
- Forecast demand from scheduled triggers, where available.

Scale-out sequence:
1. Detect sustained capacity pressure, not a single short spike.
2. Check global spend limits and provider capacity.
3. Provision or select an approved worker host.
4. Bootstrap the standard worker image, monitoring agent, security baseline, and provider registration.
5. Run health and isolation checks.
6. Mark the worker ready and allow the scheduler to place new runs.

Scale-in sequence:
1. Stop assigning new runs to the target worker.
2. Let bounded in-flight runs finish or checkpoint safely.
3. Persist final results and telemetry.
4. Drain and remove the worker from the fleet.
5. Release the host only when no required task or retained artifact depends on it.

Keep minimum warm capacity and per-customer concurrency caps to avoid cold-start spikes and noisy-neighbour behaviour. Apply queue backpressure instead of accepting unlimited work. Scaling thresholds must be tuned in beta using real workload and cost measurements.

### 27.7 Dedicated capacity lifecycle

Dedicated capacity is assigned to a workspace, or to a clearly defined group of workflows within that workspace. It is not automatically one VPS per automation. The platform should support:
- A dedicated worker pool for one workspace.
- A dedicated VPS/host for a workspace when the customer tier and isolation needs justify it.
- A reserved capacity size with defined CPU, memory, disk, and bandwidth limits.
- A change/upgrade path that creates or upgrades capacity only after showing the price impact.

Migration from shared to dedicated:
1. Validate that the dedicated target supports all workflow nodes and required regions.
2. Create and health-check the dedicated worker pool.
3. Stop new runs from entering the old placement after the cutover point.
4. Allow in-flight runs to finish or checkpoint; do not move an active process blindly.
5. Route new runs to dedicated capacity.
6. Verify telemetry, usage attribution, and budget accounting.
7. Release unused shared reservations only after the migration is confirmed.

If capacity cannot be created immediately, keep the workflow queued or show an expected activation state. Never mark it Live before the runtime is healthy and trigger registration is verified.

### 27.8 Hostinger as the initial managed compute provider

Hostinger is a candidate provider for the first managed worker fleet because its VPS plans provide KVM virtual machines, root access, NVMe storage, Docker support, and a public API. The worker-fleet interface must remain provider-neutral; Hostinger should be an adapter, not a hard-coded platform dependency.

Verified capabilities and constraints as of 14 December 2026:
- Hostinger's API documentation says the API can manage VPS, domains, and DNS programmatically, and can retrieve VPS CPU, RAM, disk, and network metrics. It also describes actions such as restarting a server. The public support page does **not by itself confirm** that our SaaS can programmatically purchase/provision arbitrary new VPS capacity on demand. Verify exact endpoints, account permissions, commercial terms, and rate limits in a proof-of-concept before promising automatic VPS creation.
- The current Hostinger Pakistan VPS page displays KVM 1 at 1 vCPU/4 GB RAM, KVM 2 at 2 vCPU/8 GB RAM, KVM 4 at 4 vCPU/16 GB RAM, and KVM 8 at 8 vCPU/32 GB RAM. The displayed promotional monthly equivalents require upfront payment for a 24-month term; the page also lists higher renewal rates. Re-check checkout pricing and term before making a purchasing decision.
- Hostinger states that individual resources such as RAM or disk cannot be upgraded separately; the whole VPS plan must be upgraded. The upgrade can take up to 10 minutes. KVM 8 is the top tier; Hostinger says additional VPS plans can be purchased and configured to share load manually.
- Hostinger's VPS CPU-credit policy says a VPS can use its allocated vCPUs at full capacity while credits last; after credits are depleted, available CPU capacity temporarily drops to 20% until credits rebuild. Sustained CPU-heavy jobs therefore need benchmarking and conservative placement.
- Hostinger provides Docker project management and performance metrics, but a production SaaS still needs its own scheduler, worker health checks, deployment controller, log pipeline, alerting, and tested disaster-recovery procedures.

Operational implication:
- **Prototype / early beta:** provision a small number of VPS hosts manually or operator-assisted; deploy a repeatable worker image; use Hostinger API for supported metrics and server-management operations after validating the endpoints.
- **Before automatic scale-out:** prove a supported API/contractual process for provisioning, payment, bootstrap, firewall/network setup, and deletion. If that is unavailable or unsuitable, use pre-provisioned capacity or add a second infrastructure provider with a verified provisioning API.
- **Do not use low-tier VPS capacity as the only production runtime** for high-volume, latency-sensitive, arbitrary-code, or browser workloads. Keep those workloads constrained and move them to a suitable sandbox/container provider after load and isolation testing.

Hostinger references:
- API capabilities: https://www.hostinger.com/support/10840865-what-is-hostinger-api/
- VPS plans and current Pakistan pricing: https://www.hostinger.com/pk/vps-hosting
- VPS upgrade constraints: https://www.hostinger.com/support/1583229-how-to-upgrade-a-vps-server-at-hostinger/
- VPS resource limits and CPU credits: https://www.hostinger.com/support/6976044-parameters-and-limits-for-hosting-plans/
- Docker project management: https://www.hostinger.com/support/hostinger-vps-how-to-manage-your-docker-projects/

### 27.9 Hybrid billing model

Keep the customer-facing price simple; keep detailed metering internal. The customer sees credits, included usage, and a clear estimated/actual cost. The platform internally records the resource events required to calculate real costs and margin.

**Shared Managed Cloud**
- Charge usage credits based on metered compute (CPU and memory over time), executions/orchestration, storage, network where measurable, and optional extended log/artifact retention.
- Include a small amount of usage in a subscription or starter allowance if the business model supports it; charge overages through credits/top-ups.
- Allocate idle shared-pool overhead across the managed service price rather than pretending every VPS cost maps to one exact customer run.
- Show pre-run estimate, actual post-run credits, and a breakdown by workflow/run. The estimate is not a guarantee; show the variables that can change actual use.

**Dedicated Managed Cloud**
- Charge a monthly reserved-capacity fee that covers the dedicated worker/host reservation, backups/operations, and platform management. This fee applies even when the customer is not using all reserved capacity because the platform is holding it for that workspace.
- Include a defined resource allowance, then charge metered overage for usage beyond it.
- Show the selected capacity size, included CPU/RAM/storage/bandwidth limits, included credits, overage policy, and any upgrade/downgrade impact before confirmation.
- Do not sell “unlimited” dedicated execution. Set concurrency, CPU, memory, storage, bandwidth, and per-run limits.

**Customer-Owned Cloud**
- Do not add a platform hosting markup for compute that runs in the customer's own cloud, preserving the user's requirement.
- Charge only separately disclosed platform services where applicable: platform subscription, central orchestration, monitoring/log retention, AI usage paid by platform keys, premium integration service, or support tier.
- Clearly separate the customer's direct provider bill from the platform invoice.

**Budget enforcement for all managed tiers**
1. Estimate and reserve credits before a run is admitted.
2. Meter resource use as the run executes; enforce per-run maximums.
3. Display configurable warning thresholds and send alerts.
4. At the hard monthly limit, stop admitting new runs and set the relevant automation/workspace to `budget_paused`.
5. Allow in-flight jobs to finish only within their already-reserved maximum or reach a safe cancellation/checkpoint.
6. Require a top-up and explicit manual resume, as the user requested.
7. Return unused reserved credits to the ledger after reconciliation.

### 27.10 Resource-placement and billing data model additions

Add or extend these entities:
- `managed_worker_pools`: provider, region, pool type (`shared`/`dedicated`/`sandbox`), capacity, status, and cost centre.
- `managed_worker_hosts`: provider resource ID, pool ID, host size, health, heartbeat, capacity, and lifecycle status.
- `workspace_execution_policies`: preferred placement (`automatic`/`shared`/`dedicated`), allowed regions, isolation tier, and fallback consent.
- `workflow_resource_profiles`: runtime class, estimated CPU/memory/time/storage/network, maximum cost, and required sandbox level.
- `execution_placements`: run ID, pool/host, placement reason, resource reservation, and actual resource use.
- `resource_reservations`: reserved credits/resources, expiry, reconciliation status, and release amount.
- `managed_capacity_subscriptions`: reserved capacity tier, renewal period, included allowance, and price version.
- `infrastructure_cost_events`: provider bill/host cost, period, resource, and internal cost allocation.

The scheduler should emit a placement reason such as `shared_default`, `customer_requested_dedicated`, `sustained_concurrency`, `resource_profile_requires_dedicated`, or `sandbox_required`. This makes support, billing disputes, and performance analysis explainable.

### 27.11 MVP implementation boundary

The product architecture supports Automatic Hybrid from day one, but the operational rollout is staged:
- **MVP:** one shared managed worker pool; resource quotas, queue fairness, execution telemetry, and credit metering. Keep arbitrary code and browser tasks disabled or route them only to a separately validated sandbox.
- **Early paid beta:** add a small pre-provisioned dedicated worker pool and manually/assisted workspace assignment. Test dedicated migration, reserved-capacity pricing, and per-tenant usage attribution.
- **Scale phase:** automate worker-host provisioning only after the Hostinger provisioning path or another provider API is verified. Add automated scale-out/scale-in, dedicated capacity purchase, host draining, and provider failover with customer consent.

This preserves the selected Automatic Hybrid product model without pretending that every infrastructure operation is already automated or that a small initial budget can operate a production fleet.
