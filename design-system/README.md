# Design system

Monochrome, calm, thin borders, light and dark. Color is only for status.

**One source of truth: `tokens.json`.**
```
tokens.json ──pnpm tokens──► tokens.css      (CSS variables, light + dark)
tokens.json ──────────────► tailwind.preset.ts (imported by tailwind.config.ts)
```
- Never hard-code a color, size, shadow, duration or z-index. Use a Tailwind class from the preset (`bg-surface`, `text-muted-foreground`, `rounded-lg`, `z-modal`, `duration-fast`).
- Change a value in `tokens.json`, run `pnpm tokens` (also part of `pnpm check`). `tests/unit/tokens.test.ts` fails if any color drops below 4.5:1.
- Components: generic ones in `components/ui`, product ones in `components/platform`. See `components.md`.
- Living style guide: run `pnpm dev` and open `/design-system` (light and dark side by side).
- Theme: `.dark` or `.light` on `<html>`; with neither, the system setting applies. `ThemeToggle` stores the choice.

| File | Topic |
|---|---|
| `typography.md` | Fonts, scale, rules |
| `colors.md` | Ramp, status colors, contrast table |
| `spacing-layout.md` | Spacing, radius, shadow, z-index, breakpoints, containers |
| `components.md` | Every component, states, do and don't |
| `motion.md` | Durations, easing, reduced motion |
| `icons.md` | Icon set and sizes |
