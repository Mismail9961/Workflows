# Motion

| Token | Value | Use |
|---|---|---|
| `duration-fast` | 120ms | Hover on rows, tooltips |
| `duration-base` (default) | 200ms | Buttons, inputs, menus, drawers |
| `duration-slow` | 320ms | Meters, large layout changes |
| `ease-standard` (default) | `cubic-bezier(0.2, 0, 0, 1)` | Everything |

Rules: animate only color, opacity, shadow and transform. No bounce or looping decoration; the only loop is the loading skeleton/spinner and the "running" dot. `prefers-reduced-motion: reduce` shortens every animation and transition to ~0ms (global rule in `app/globals.css`). Information must never depend on motion.
