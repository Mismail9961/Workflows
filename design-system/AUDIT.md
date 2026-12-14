# Design audit (Step 1, read-only)

Scope: `app/`, `components/`, `lib/`, `tailwind.config.ts`, `app/globals.css`, `tests/unit/tokens.test.ts`.
No code was changed. The repo is at **step 1 of 11** (shell only), so the audit is short.
Dependencies are not installed in this container, so nothing was rendered or measured in a browser.

## 1. Tokens that exist today

| Group | Found | Where |
|---|---|---|
| Colors (HSL channels) | `background` 0 0% 100, `foreground` 0 0% 4, `surface` 98, `muted` 96, `muted-foreground` 32, `border` 89, `primary` 4, `primary-foreground` 100, `ring` 4 | `globals.css` |
| Status colors | `success` 142 72% 27, `warning` 26 90% 34, `danger` 0 74% 40, `info` 224 76% 44 (all ≥ 4.5:1 on white, tested) | `globals.css` |
| Missing colors | `running`, `waiting`, any dark values, text-subtle, soft status backgrounds, overlay | – |
| Font | Geist Sans via `geist` package → `--font-geist-sans`, fallback `system-ui, sans-serif`. **No mono font.** | `layout.tsx`, tailwind |
| Font sizes | `xs` 12, `sm` 14, `base` 15 (not 16), `lg` 18, `xl` 24, `2xl` 36. Missing 16, 20, 30, 48 | tailwind |
| Spacing | Tailwind default 4-pt scale + `sidebar` (15rem) and `topbar` (3.5rem) | tailwind, `globals.css` |
| Radius | `--radius` 0.375rem (6px); `sm` 4, `md` 6, `lg` 8, `full`. No 12 or 16 | tailwind |
| Borders | Global `* { border-color: border }`; 1px everywhere | `globals.css` |
| Shadows | None defined. `shadow-sm` (Tailwind default) used once, in dropdown | `dropdown-menu.tsx` |
| z-index | Raw numbers in components: `z-30` topbar, `z-40` sheet overlay, `z-50` sheet, menu, skip link | components |
| Breakpoints | Tailwind defaults (640/768/1024/1280/1536). Only `md` is used | components |
| Motion | `prefers-reduced-motion` blanket rule exists. No duration or easing tokens; `transition-colors` default, `animate-pulse`, `tailwindcss-animate` | `globals.css` |
| Theme | Light only (DECISIONS.md: "A dark theme was not requested") | – |

## 2. Components

`components/ui` (4 files, shadcn-style on Radix + cva):

| Component | Variants | States present | States missing |
|---|---|---|---|
| `Button` | variant: primary, outline, ghost. size: default 36, sm 32, lg 44, icon 36 | hover, disabled (opacity 50, no pointer events), focus (global rule) | loading, active, error. Default and sm are under 44px touch height |
| `DropdownMenu` (+Content, Item) | none | highlighted, disabled | no separator, label, checkbox, sub-menu |
| `Sheet` (left drawer only) | none | open animation | no right/bottom side, no close animation |
| `Skeleton` | none | pulse | – |

`components/layout` (12 files): `Brand`, `Sidebar`, `SidebarNav`, `MobileNav`, `Topbar`, `WorkspaceSwitcher` (placeholder), `NotificationsMenu` (placeholder), `PageShell`, `PageSkeleton`, `EmptyState`, `ErrorState`, `nav-items`.

`components/editor` and `components/builder` **do not exist yet** (steps 5 and 7).

Not present at all: IconButton, Input, Textarea, Select, Checkbox, Switch, Tabs, Badge/StatusDot, Card, Table, Modal, Drawer (right/bottom), Tooltip, Toast, Breadcrumbs, Pagination, Avatar, Command palette, FormField, and every platform component in the brief.

## 3. Inconsistencies and gaps

1. **Token mismatch with the brief:** type scale has 6 of 9 sizes, `base` is 15px not 16; radius lacks 12/16; no shadow scale; no mono font.
2. **Raw values in components:** `z-30/40/50`, `w-sidebar` fine, but `max-w-6xl`, `max-w-5xl`, `max-w-sm`, `max-w-xl`, `max-w-md`, `max-w-[85vw]`, `py-24`, `py-16`, `p-8`, `px-6` are one-off per file. Page width is hard-coded in `PageShell`, `PageSkeleton` and the landing page separately.
3. **Duplicated skeleton:** `PageSkeleton` repeats `PageShell`'s container classes by hand.
4. **Primary used as "active nav" fill:** `SidebarNav` uses solid `bg-primary`, which competes with the one primary action per screen.
5. **`primary/85` hover** relies on alpha of the HSL var; works only because channels are stored without `hsl()`. Dark theme must keep that pattern.
6. **Focus ring:** one global `:focus-visible` rule, offset 2px, ring color = foreground. Fine, but on dark surfaces and on `bg-primary` (active nav) the ring needs checking.
7. **Sheet close button** is 24px (`p-1` + 16px icon): below the 44px touch target. Button `default`/`sm`/`icon` are 36/32/36.
8. **Disabled state** is opacity only; no `aria-disabled` handling for links styled as buttons.
9. **Error state** uses `text-danger` icon only, no retry loading state. `error.tsx` destructures a `retry` prop; Next 16 passes `unstable_retry`/`reset`. **Needs checking against `node_modules/next/dist/docs` once installed** (AGENTS.md); this is behavior, so I will flag it, not fix it silently.
10. **`not-found.tsx` is outside the app shell** and uses `EmptyState` (dashed border, no page title); no 500, no-permission or maintenance page.
11. **Mobile:** sidebar becomes a left sheet. The brief wants a bottom tab bar; nine nav items do not fit one, so a "More" sheet is needed.
12. **`tokens.test.ts`** parses `globals.css` with a regex for `--name: H S% L%`. Any token move (to `tokens.css`, hex, or dark blocks) breaks it; it must be rewritten to read `tokens.json`.
13. **`components.json`** points shadcn at `app/globals.css`; the CLI would keep writing there.
14. Repo rule: files under 250 lines, one job per file. `components.md` and a full gallery must be split accordingly.

## 4. Pages that exist

| Route | State today |
|---|---|
| `/` landing | Hero + 3 steps + footer. No features, templates, pricing, FAQ |
| `/login`, `/signup` | Placeholder card, link to dashboard. No form |
| `/dashboard`, `/automations`, `/create`, `/templates`, `/runs`, `/connections`, `/usage`, `/team`, `/settings` | Page title + one `EmptyState` each |
| `/automations/[id]` | Placeholder (editor is step 5) |
| `loading.tsx`, `error.tsx` (app group), `not-found.tsx` | Basic skeleton, error with retry, 404 |

Does not exist: forgot/reset password, email verification, onboarding (3 screens), approvals, notifications, run detail, template preview, connection wizard/detail, 500, no-permission, maintenance, `/design-system`.
