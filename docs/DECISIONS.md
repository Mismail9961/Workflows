# Decisions

- **Plain SQL, no ORM.** The numbered migrations are the only schema definition.
- **Auth.js with email and password.** Supabase is not set up.
- **Restricted database role** for app and worker, so Row Level Security is enforced.
- **Worker is a separate process** from the same codebase.
- **Added tables:** `jobs` (worker queue) and `secret_values` (encrypted secrets, server only).
- **Templates use MVP nodes only.** Spec section 20 assumes a new-Gmail trigger, GitHub,
  database and CRM nodes. Those use webhook or schedule triggers and HTTP requests instead.
- **Pinned versions:** TypeScript 5.9 and ESLint 9, because Next's lint plugins may lag behind
  the newest majors. Tailwind 3.4, so tokens can live in `tailwind.config.ts`.
- **Light and dark themes.** Requested with the design-system work. Class-based override (`.dark`/`.light` on `<html>`), otherwise the system setting.
- **Design tokens live in `design-system/tokens.json`.** `pnpm tokens` generates `tokens.css`; the Tailwind preset reads the JSON. `tokens.test.ts` checks contrast in both themes.
- **Platform components are presentational** (`components/platform`), with no data, until their steps.
- **Added UI dependencies:** Radix tabs, tooltip, checkbox, switch, select, avatar, toast, and `cmdk`.
- **The product is called Orqly,** set in `components/layout/brand.tsx`.
- **Phone navigation is a bottom tab bar** (4 tabs + "More" sheet). The hamburger menu was removed.
- **The editor is a full-screen route outside the app shell** (`/editor/[id]`), lazy-loaded. Until step 5 the canvas is a static preview (no React Flow). Side panels become bottom sheets below 1024px.
- **Modal and drawer close buttons have no tooltip**, because a tooltip opened by autofocus swallowed the first Escape press.
- **Live tests always ask for confirmation** and are labelled LIVE; mock results are labelled MOCK.
- **Approvals added to the sidebar** (it has its own page, `/approvals`), since approving is a separate job from browsing runs.
- **Retry, cancel, approve, reject, apply fix, revoke and clone all confirm first.** Applying an AI fix only creates a draft.
- **The `.sql` migration is each domain's schema file.** Typed query files in `lib/db/` are added
  with the features that use them.
- **Roles are global, fixed data.** Custom roles are not in the MVP.
- **Permissions follow the Team page table** (`db/seed/001_roles.sql`).
- **Money is stored in micros** (millionths of a US dollar) as integers.
- **Six templates** from spec section 20 are seeded. The five sample templates in the UI are
  replaced by these in step 11. Their step settings are checked against real schemas in step 4.
- **Migrations may still be edited** while nothing is deployed. After editing one, reset the local
  database with `docker compose down -v && pnpm db:setup` (this deletes local data).
- **Technical redesign (requested, replaces the first premium pass).** Sharp corners (2–8px),
  ruled columns with grid lines, mono uppercase labels, "/ Title /" headings, two-part arrow
  buttons, numbered FAQ, and dark hero, closing band and footer. Sans and mono only; the serif
  from the first pass was removed.
- **One accent color (requested).** Blue (`accent`, #1a56ff light, #6b8cff dark) is allowed for
  labels, active states, focus rings and primary calls to action. This relaxes the
  "color only for status" rule; status colors are unchanged. `tokens.test.ts` checks its contrast.
- **Dark showcase panels use the `dark` class** (hero preview, sign-in panel, dashboard prompt), so
  they use the dark theme tokens in both themes instead of hard-coded colors.
- **Motion was widened on request**: entrances, hovers and two marketing-only loops (see
  `design-system/motion.md`). All of it stops under reduced motion.
- **Sign-in pages are a split screen from 1024px**: a dark brand panel beside the form.
- **Landing page rhythm (requested).** Ruled columns alternate with full-width bands (the dark
  "Built in" band and the layers diagram), with dotted gaps between every block. The hero
  background is two chains of step boxes, one down each side, with light running along the lines
  between them (replaced the drifting lights and grid floor on request). Shown from 1280px wide.
- **AI builder will use Gemini first (requested), on the free tier.** This replaces "Anthropic first".
  Test data only: Google may use free-tier content to improve its products.
- **Sessions are checked in the database on every request** (`user_sessions`). The Auth.js cookie only
  names the session, so signing out a device, resetting a password or removing a member works at once.
- **There is no `/api/auth` route.** Forms use server actions, which call `requirePermission()`
  through `withPermission()`. Pages call `requirePageAccess()`; `tests/unit/access.test.ts` checks that each one does.
- **Email must be confirmed before logging in, and confirming asks for the password.** Otherwise someone
  could register another person's address and wait for them to click the link.
- **The Owner role cannot be given, changed or removed,** and nobody can change their own role, so a
  workspace always has an Owner. Transferring ownership is not in the MVP.
- **Emails are printed to the server log** (`EMAIL_TRANSPORT=log`) until an email service is chosen.
  Without that setting, sending fails instead of quietly logging private links.
- **Attempts are limited** per email or person and per address, over 15 minutes (`auth_allow_attempt`).
  This relies on the hosting proxy setting `x-forwarded-for`.
- **Data between steps is merged by name.** Each step sees every earlier output; the latest value of a
  name wins, and `{{steps.<id>.<name>}}` reaches one step exactly. "Ask AI" saves under a name you choose.
- **`lib/workflow/registry.ts` is the list of steps.** The database catalog mirrors it (tested). Steps get
  network, AI and logins only through `StepContext`, so they cannot reach secrets or the network directly.
- **In web addresses, `{{ }}` cannot be used in the host,** and headers that hold keys are refused.
  Keys belong in a connection, never in the automation itself.
- **`safeFetch` checks the address while connecting,** so a changing DNS answer cannot reach a private one.
- **Mock runs execute logic steps for real** and use sample output for apps, AI, waits and approvals.
- **Rejecting an approval ends the run.** A separate "rejected" path is not in the MVP.
- **Added dependency `croner`** (no dependencies of its own) to read schedules, including clock changes.
- **Autosave names the revision it started from.** If someone else saved in between, it stops and offers the
  newest version instead of overwriting. Live co-editing is not in the MVP.
- **The editor fetches its own draft on opening,** because the browser's Back button can restore an old page.
- **Steps can also be connected from the side panel,** since dragging lines needs a pointer.
- **Adding a second start replaces the first and keeps its lines.** An automation has exactly one start.
- **Deleting an automation archives it,** so its past runs stay. There is no restore button in the MVP.
- **Lists of automations are real.** The `?state=` preview was removed from `/automations`.
- **Templates still use sample data** until step 11.
- **The worker is `worker/`, a separate process** (`pnpm worker`; `pnpm dev` starts it too). Added dependency `tsx` to run it.
- **Each run has one job, and steps run one at a time.** Every result is saved before the next step starts, so another
  worker can continue after a crash. Waits and approvals hold no worker.
- **A step that changes something outside is never repeated by itself after an unclear failure,** such as a timeout
  or a crash, because it could happen twice. A person decides with Retry. Other steps are tried up to 3 times.
- **When a step fails, the run stops at once,** including branches that are waiting. Retry continues from the failed
  step and asks again for approvals that were still open.
- **A joining step runs when at least one line into it was taken,** after all the others have finished or been skipped.
- **Rejected and unanswered approvals end as "Stopped", not "Failed",** since nothing went wrong.
- **The time limit counts working time only,** not waits. The memory limit is enforced as a limit on the data a run
  holds (a quarter of the megabytes), because steps are our own code and only their data varies.
- **`claim_job()` is the only way a worker reaches another workspace's queue.** It also enforces how many runs a workspace may have at once.
- **Step results are stored as they are, because later steps need them,** and hidden (`lib/security/redact.ts`) whenever
  they are shown. Logs and errors are redacted before they are saved.
- **Next.js no longer prints action arguments** in development, because they can hold passwords and keys.
- **Live tests run a copy of the saved draft.**
- **Gemini is the only working AI provider,** because its free plan costs nothing. Anthropic and OpenAI are stubs behind
  the same interface (`lib/ai`). `AI_PROVIDER` picks one for the whole app; a choice per workspace comes later.
- **Each AI request may try three Gemini models.** The newest free ones are often overloaded or hang, so steadier ones go first.
- **A workspace gets 200 AI answers a day,** counted in `ai_usage_ledger`, since everyone shares one free key.
- **Anything that looks like a password or key is hidden before it is sent to an AI** and before a message is saved.
- **The AI proposes steps by name; ids, versions, positions and accounts are set by us** (`lib/builder/compile.ts`).
  Mistakes go back to the AI twice at most. What is still open is shown in the editor like any other unfinished step.
- **If the plan asks for an approval and the AI leaves it out, nothing is built,** because messages would go out unseen.
- **A conversation is private to the person who started it.** The finished automation belongs to the workspace.
- **A new message discards the plan,** so an outdated plan can never be built.
- **The webhook start has an optional example,** used only for tests. The builder fills it with made-up data.
- **One Google connection covers Gmail and Sheets.** Signing in asks for sending email and editing sheets, never for reading email.
- **Each secret is sealed to its workspace, connection and kind,** so a value copied to another row cannot be opened. The key is `SECRETS_KEY`.
- **A login is only ever sent to its own service.** Google and Slack hosts are fixed; an API key works with the one https site
  it was saved with. This also covers redirects, and a step cannot use an account of a different app.
- **An API key is tested before it is saved.** Only a refusal or no answer counts as failed, since many services have no test page.
- **Renewing a login locks its row,** because Slack's refresh tokens work once and several runs may need it together.
- **Reconnecting must use the same account,** so automations never start sending from someone else's address unnoticed.
- **Removing deletes our copy first, then ends access at the service.** Google and Slack end it for this whole app, so other
  workspaces that use the same account have to reconnect. The page says so.
- **The "AI provider key" connection was dropped.** AI uses one key for the whole app until a workspace can choose its provider.
- **Problems while signing in travel in a 15-second cookie,** not in the address, so nobody can make links that show their own text.
- **Publishing checks the draft the person saw.** If someone else changed it in between, nothing is published.
- **Going back makes an old version live again** without changing the draft or adding a version. It is checked again first,
  because its accounts may be gone.
- **A webhook's secret address is its only proof,** since most senders cannot sign requests. It stays the same across versions,
  is stored encrypted plus as a hash, and can be replaced. Checking signatures of particular services is not in the MVP.
- **Webhooks are only stored when they arrive;** the worker starts the run about a second later. A workspace may have 100 waiting.
  `receive_webhook()` is the only thing the sender's request can do in the database.
- **`/api/hooks` is the one API route without `requirePermission()`,** because the sender has no account.
- **Repeated events are recognised by an id header** (`Idempotency-Key` and those of GitHub, Shopify and Standard Webhooks) for 3 days.
- **Schedule times missed while no worker ran, or while paused, are not made up for** beyond one run.
- **Operators may pause and resume,** so they can stop an automation that misbehaves. Publishing and going back need Builder.
- **Prices are placeholders** (`lib/budget/prices.ts`): $0.001 a live step plus $0.0001 a second, plus paid AI. Sample-data runs are free.
  Every charge keeps the price version.
- **Without a limit nothing is stopped.** Months, and the days in the chart, are in UTC.
- **A run first sets aside its usual cost.** If that no longer fits, the budget pauses, even slightly below the limit. If only
  runs in progress are in the way, the new run is refused without pausing. Paid AI models are not in the estimate.
- **Runs in progress finish after a budget stop,** so a budget can be passed by a little.
- **Only an owner or admin resumes after a budget stop.** Automations someone paused by hand stay paused.
- **Preview credit raises this month's limit only.** No payment is taken.
- **Alerts go to people whose role can act on them;** each person chooses in-app and email. Failed tests send none, and an
  automation that keeps failing is mentioned once an hour.
- **Alert emails are sent by the worker,** three tries. A crash at the wrong moment can send one twice, never lose it.
- **The AI is asked for a fix only when someone presses the button,** to save the free answers. It gets the error, the redacted
  settings, and only the names and kinds of the data, never the values.
- **A fix can change the settings of the failed step only,** never the account. It goes into the draft after approval, and is
  refused when the step was changed after the run.
- **Templates are files in `db/seed/templates`,** loaded into a read-only table by `pnpm db:seed`. Tests check that each one is complete.
  Copying makes an ordinary draft in the person's time zone; accounts and places to send to are left open.
- **Finished runs lose their details after 7 days and disappear after 30,** as the spec suggests. An owner can change both in Settings.
  The worker cleans up every hour. Costs and the audit log stay. A run without details cannot be retried.
- **The API keys tab was removed.** It was a mock-up and is not in the MVP list.
- **The goal from the welcome page waits in the browser tab** and only fills the builder's box; the person still presses Send.
- **Search loads automations, the last 20 runs and templates when it opens** and filters them in the browser.
- **The package and Docker names stay `automation-platform`** after the rename, because the local database volume is tied to them.
- **Privacy, Terms and Security describe only what the code does.** Change them when storage, cookies, AI providers or permissions
  change. The operator's legal name and governing law are left out until known, and a lawyer should check them before launch.
