# Plan (waiting for "go")

## Conflicts with project rules (CLAUDE.md wins) — need your decision
1. **Scope vs "no features outside the MVP list" and "one step, then stop".** The brief designs pages for steps 3–11 that have no backend yet (editor, runs, approvals, budgets, connections, templates, builder). I propose building them as **static, mock-data screens** under the existing routes, with no business logic, API or DB changes.
2. **Items not in the MVP list:** landing pricing section, command palette, custom permission matrix, API keys, audit log, retention settings, maintenance page, email verification screens. I propose: design the visual component and a placeholder screen, mark each `TODO(step N)`, and wire nothing.
3. **Dark theme:** `docs/DECISIONS.md` says light only. Your brief asks for both, so I will update that decision.
4. **Files under 250 lines:** the 10 `.md` files and the style guide are split per topic (`/design-system/*` route gets one file per section).
5. **"Do not change… the visual layer only":** `tests/unit/tokens.test.ts` and `components.json` read the old tokens. I would rewrite the test to read `tokens.json` (same 4.5:1 rule, both themes). That is test code, not business logic.

## Stack decisions
- Keep Tailwind 3 + Radix + cva (already in the repo). Add **Geist Mono** (already in the `geist` package, no new dependency). Dark mode via `.dark` class; a small theme toggle, default follows the system.
- Add Radix packages only where needed (tabs, tooltip, checkbox, switch, select, toast). `cmdk` for the command palette. No chart library: usage charts are plain SVG. Each new dependency is listed before install.
- `tokens.json` → `tokens.css` and `tailwind.preset.ts` via one small script (`pnpm tokens`), so there is a single source.

## Order of work (each group stops for your review)
0. **This step:** AUDIT.md, PLAN.md, draft `tokens.json` (done, no code changed).
1. Design system docs + tokens + preset + `/components/ui` + `/design-system` route.
2. Public (landing, login, signup, forgot/reset, verify) + onboarding.
3. App shell + dashboard (bottom tab bar on mobile with a "More" sheet).
4. Builder + editor (static canvas mock, bottom sheets on mobile).
5. Runs + approvals + templates + connections.
6. Usage/budgets, team, notifications, settings, system pages.
7. Checks at 390/768/1440 in light and dark, `pnpm check`, axe via Playwright (pre-installed Chromium), `CHANGELOG.md`.

## Token set (draft, `design-system/tokens.json`)
- **Neutral ramp:** 50 #fafafa · 100 #f5f5f5 · 200 #e5e5e5 · 300 #d4d4d4 · 400 #a3a3a3 · 500 #737373 · 600 #525252 · 700 #404040 · 800 #262626 · 900 #171717.
- **Light:** bg #fff, surface #fafafa, muted #f5f5f5, border #e5e5e5, text #171717 / #525252 / #666. **Dark:** bg #0a0a0a, surface #141414, muted #1f1f1f, border #2e2e2e, text #fafafa / #a3a3a3 / #8a8a8a.
- **Status (light → dark):** success #15803d→#4ade80, warning #b45309→#fbbf24, danger #b91c1c→#f87171, info #1d4ed8→#60a5fa, running #6d28d9→#a78bfa, waiting #0e7490→#22d3ee.
- **Contrast (checked with a script):** all status and text colors are ≥ 4.5:1 on background and surface in both themes. On the `muted` fill, light `text-subtle` #737373 was 4.3, so I used #666. Borders are intentionally low contrast (1.3–1.5:1, decorative); form-control borders use `border-strong`.
- **Type:** Geist Sans + Geist Mono; 12/14/16/18/20/24/30/36/48. Body becomes 16 (now 15).
- **Radius** 6/8/12/16 · **Shadow** 3 very soft levels · **Space** 4-pt · **Breakpoints** 360/640/768/1024/1280/1536 · **Motion** 120/200/320 ms, `cubic-bezier(0.2,0,0,1)`.

## Open questions
- OK to build later pages as static mock screens (point 1)?
- Is a violet "running" and cyan "waiting" acceptable alongside blue "info"? They are the only way to keep six statuses distinguishable without red/green alone.
- Product name stays "Automate" (placeholder)?
