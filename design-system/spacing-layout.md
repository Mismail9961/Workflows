# Spacing and layout

- **Spacing:** 4-pt base, Tailwind steps (`1` = 4px, `2` = 8, `3` = 12, `4` = 16, `6` = 24, `8` = 32, `12` = 48, `16` = 64). Prefer 8-pt steps for section gaps; page padding `px-4 md:px-8`.
- **Radius:** `sm` 6 (menu items, tooltips) · `md` 8 (buttons, inputs) · `lg` 12 (cards) · `xl` 16 (modals, bottom sheets) · `full` (badges, avatars).
- **Shadow (very soft):** `shadow-sm` raised cards · `shadow` menus · `shadow-lg` modals and drawers.
- **z-index:** `z-sticky` 20 · `z-topbar` 30 · `z-overlay` 40 · `z-modal` 50 · `z-popover` 60 · `z-toast` 70.
- **Breakpoints (min-width):** `xs` 360 · `sm` 640 · `md` 768 · `lg` 1024 · `xl` 1280 · `2xl` 1536. Design mobile-first at 390, check 768 and 1440.
- **Containers:** `max-w-narrow` 640 (forms, auth) · `max-w-page` 1152 (app pages) · `max-w-wide` 1280 (style guide, landing).
- **App shell:** sidebar 15rem from `md`; topbar 3.5rem. TODO(step 3): bottom tab bar on phones.
- **Touch targets:** 44px minimum on phones (`min-h-touch`); controls shrink to 40/32px at `md` and above.
- No horizontal page scroll. Tables scroll inside their own box.
