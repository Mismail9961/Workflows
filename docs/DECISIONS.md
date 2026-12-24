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
- **Product name "Automate"** is a placeholder, set in `components/layout/brand.tsx`.
- **Dashboard states are previewable** with `/dashboard?state=data|empty|loading|error`. Default is empty because no runs exist yet; "data" is labelled "Sample data". Remove when step 6 provides real data.
- **Phone navigation is a bottom tab bar** (4 tabs + "More" sheet). The hamburger menu was removed.
- **The editor is a full-screen route outside the app shell** (`/editor/[id]`), lazy-loaded. Until step 5 the canvas is a static preview (no React Flow). Side panels become bottom sheets below 1024px.
- **Modal and drawer close buttons have no tooltip**, because a tooltip opened by autofocus swallowed the first Escape press.
- **Live tests always ask for confirmation** and are labelled LIVE; mock results are labelled MOCK.
- **Approvals added to the sidebar** (it has its own page, `/approvals`), since approving is a separate job from browsing runs.
- **Runs, approvals and templates use sample data** and the `?state=` preview pattern. Run detail previews other states with `?status=running|waiting|success`.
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
