# Components

All states below are built in. Hover, focus-visible and active come from classes; disabled, loading and error from props. Focus is one global 2px outline (`:focus-visible`) in the `ring` color. See them live at `/design-system`.

## `components/ui`
| Component | Variants / props | Notes |
|---|---|---|
| `Button` | `variant` primary, outline, ghost, danger · `size` sm, default, lg, icon · `loading` · `asChild` | One primary per screen. `loading` disables and sets `aria-busy`. Danger only after confirmation. |
| `IconButton` | `label` (required) | Wraps Button + Tooltip. |
| `Input`, `Textarea` | `aria-invalid` shows the error border | Wrap in `FormField`. |
| `Select` | Radix select parts | Use for 4+ options, otherwise radio or tabs. |
| `Checkbox`, `Switch` | checked, indeterminate, disabled | 44px hit area. Switch for instant settings, checkbox for forms. |
| `Tabs` | List, Trigger, Content | Use only when each tab has its own panel. Scrolls sideways on phones. |
| `FilterChips` | `options`, `value`, `onChange` | Toggle buttons that filter a list (no panels). |
| `Badge`, `StatusDot` | `status` success, warning, danger, info, running, waiting, neutral | Always has text. |
| `Card` | `interactive` adds hover shadow | |
| `Table` | Head, Body, Row, HeaderCell, Cell | Scrolls in its own box on phones. |
| `Modal` | `title`, `description`, `footer` | Confirmations and short forms. |
| `Drawer` | `side` left, right, bottom | Bottom = phone sheet. |
| `DropdownMenu` | Item, Label, Separator | |
| `Tooltip`, `Toast` (`useToast`) | Toast has `status` | Toast viewport is announced to screen readers. |
| `Skeleton`, `EmptyState`, `ErrorState` | EmptyState needs a next action; ErrorState needs `onRetry` | |
| `Breadcrumbs`, `Pagination`, `Avatar` | | |
| `CommandPalette` | `items` | Built on `cmdk`. TODO(step 5): wire `/` and Cmd/Ctrl+K. |
| `FormField` | `label`, `hint`, `error`, `optional` | Links label, hint and error to the control. |

## `components/platform` (presentational only; real data arrives in later steps)
`NodeCard` (default, selected, running, success, error, waiting, disabled) · `Edge` · `NodeDrawerList` · `SettingsPanel` · `ModeLabel` (MOCK / LIVE) · `ChatBubble` · `ChecklistItem` · `RunTimelineRow` · `DiffViewer` · `BudgetMeter` · `ConnectionCard` · `TemplateCard` · `PermissionMatrix`.

## Do and don't
- Do give every empty state a next step; every error a retry; every icon-only control a label.
- Do label tests MOCK or LIVE with `ModeLabel`, and confirm anything destructive or with real side effects.
- Don't use color alone, hard-coded values, a second primary button, or new one-off components when a variant fits.
- Modal and drawer close buttons deliberately have no tooltip (it swallowed the first Escape press).
- Known gap: the editor canvas (React Flow) is built in step 5. Phone navigation is the bottom tab bar (`components/layout/bottom-tabs.tsx`).
