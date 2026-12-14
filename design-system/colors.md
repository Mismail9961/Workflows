# Colors

Tokens are RGB channels (`--foreground: 23 23 23`) so Tailwind can add opacity (`bg-success/10`).

**Neutral ramp (10 steps):** 50 `#fafafa` · 100 `#f5f5f5` · 200 `#e5e5e5` · 300 `#d4d4d4` · 400 `#a3a3a3` · 500 `#737373` · 600 `#525252` · 700 `#404040` · 800 `#262626` · 900 `#171717`.

| Token | Light | Dark | Use |
|---|---|---|---|
| `background` | #ffffff | #0a0a0a | Page |
| `surface` | #fafafa | #141414 | Sidebar, table header, raised areas |
| `muted` | #f5f5f5 | #1f1f1f | Hover, fills, skeletons |
| `border` | #e5e5e5 | #2e2e2e | Dividers, cards (decorative) |
| `border-strong` | #8a8a8a | #6b6b6b | Form controls (3:1 minimum) |
| `foreground` | #171717 | #fafafa | Text |
| `muted-foreground` | #525252 | #a3a3a3 | Secondary text |
| `subtle-foreground` | #666666 | #8a8a8a | Placeholders, disabled text |
| `primary` / `primary-foreground` | #171717 / #fff | #fafafa / #0a0a0a | The one main action |
| `ring` | #171717 | #fafafa | Focus outline |

**Status (text and dot colors):** success `#15803d`/`#4ade80` · warning `#b45309`/`#fbbf24` · danger `#b91c1c`/`#f87171` · info `#1d4ed8`/`#60a5fa` · running `#6d28d9`/`#a78bfa` · waiting `#0e7490`/`#22d3ee` (light/dark). Soft fills use 10% opacity (`bg-success/10`).

## Contrast (WCAG AA, 4.5:1) — enforced by `tests/unit/tokens.test.ts`
Every text and status color is checked against `background`, `surface` and `muted` in both themes. Lowest values: light success on muted 4.6, light waiting on muted 4.9, light subtle-foreground on muted 5.2; all others higher. Foreground on background is 17.9 (light) and 19.0 (dark). Form borders are checked at 3:1.

Rules: never use color as the only signal (every status has a word); use status colors only for status; one primary button per screen.
