# Changelog

## Added
- `design-system/`: `tokens.json` (source of truth), generated `tokens.css`, `tailwind.preset.ts`, and the guides (README, typography, colors, spacing-layout, components, motion, icons), plus `AUDIT.md` and `PLAN.md`.
- `pnpm tokens` (`scripts/build-tokens.mjs`), run as part of `pnpm check`.
- Light and dark themes, with a toggle and no flash on load. Geist Mono.
- `components/ui` (24): Button (loading, danger), IconButton, Input, Textarea, Select, Checkbox, Switch, Tabs, FilterChips, Badge/StatusDot, Card, Table, Modal, Drawer (left, right, bottom), DropdownMenu, Tooltip, Toast, Skeleton, EmptyState, ErrorState, Breadcrumbs, Pagination, Avatar, CommandPalette, FormField.
- `components/platform` (13): NodeCard, Edge, NodeDrawerList, SettingsPanel, ModeLabel (MOCK/LIVE), ChatBubble, ChecklistItem, RunTimelineRow, DiffViewer, BudgetMeter, ConnectionCard, TemplateCard, PermissionMatrix.
- `/design-system` living style guide, light and dark side by side.
- Pages (static, sample data, `TODO(step N)` where logic goes):
  - Public: landing, login, signup, forgot and reset password, verify email.
  - Onboarding: goal, workspace, invite.
  - App: dashboard, create (AI builder), automations list and detail, editor (full screen), runs and run detail, approvals, templates and detail, connections (catalog, wizard, detail), usage and budgets, team, notifications, settings.
  - System: 404, 500, no permission, maintenance.
- Phone bottom tab bar with a "More" sheet, global search (Cmd/Ctrl+K), Approvals in the sidebar.
- Preview states with `?state=` on list pages.

## Changed
- Type scale is now 12/14/16/18/20/24/30/36/48 (body 16px, was 15). Radii are 6/8/12/16. Added shadows, z-index, duration and easing tokens.
- Touch targets are at least 44px on phones.
- `tests/unit/tokens.test.ts` reads `tokens.json` and checks 4.5:1 text contrast and 3:1 form borders in both themes.
- `tailwind.config.ts` now only loads the preset.
- Active sidebar item is a quiet fill, not solid black.
- Reduced motion is respected everywhere.

## Removed
- `components/ui/sheet.tsx` (replaced by `Drawer`) and `components/layout/mobile-nav.tsx` (replaced by the bottom tab bar).
- `components/layout/empty-state.tsx` and `error-state.tsx` (moved to `components/ui`).
- The old HSL tokens in `globals.css`.

## Known gaps
- Lighthouse was not run; accessibility was checked with axe (WCAG 2.0 and 2.1 A and AA) at 390, 768 and 1440 in both themes.
- Real data, auth, the React Flow canvas, undo/redo and per-step forms belong to later build steps.
