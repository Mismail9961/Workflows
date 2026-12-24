# Motion

| Token | Value | Use |
|---|---|---|
| `duration-fast` | 120ms | Hover on rows, tooltips |
| `duration-base` (default) | 200ms | Buttons, inputs, menus, drawers |
| `duration-slow` | 320ms | Meters, large layout changes |
| `ease-standard` (default) | `cubic-bezier(0.2, 0, 0, 1)` | Everything |

Rules: animate only color, opacity, shadow and transform. No bounce. Looping is limited to the loading skeleton/spinner, the "running" dot, and marketing-only decorations: the "works with" strip (`animate-marquee`), the dashed connector lines in example automations (`animate-flow`), and the hero background (`animate-drift`, `animate-grid-pan`, `animate-beam`).

| Animation | Use |
|---|---|
| `animate-rise` | Entrance: page headers, cards, hero lines. Stagger with `[animation-delay:120ms]`. |
| `animate-grow` | Meters and budget bars filling from the left. |
| `animate-flow` | Dashed line between steps in example automations. |
| `animate-marquee` | The landing page "works with" strip. Duplicate content is `aria-hidden`. |
| `animate-drift` | Hero only: blurred light drifting slowly. Set `--drift-x`/`--drift-y` per blob. |
| `animate-grid-pan` | Hero only: the grid floor scrolling toward the viewer. |
| `animate-beam` | Hero only: light pulses along thin lines. Hidden under reduced motion. |
| `hover-lift` (utility) | Clickable cards rise 3px and gain `shadow-lg`. |
| Plane lift (landing layers) | The hovered layer rises 14px and turns accent. Decorative only. |

Entrances only set their starting point in `from`, so every element ends in its own style. `prefers-reduced-motion: reduce` shortens every animation and transition to ~0ms (global rule in `app/globals.css`). Information must never depend on motion, and nothing starts hidden for an animation to reveal.
