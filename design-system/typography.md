# Typography

- **UI:** Geist Sans (`font-sans`), fallback `ui-sans-serif, system-ui`. **Code, logs, IDs, MOCK/LIVE labels:** Geist Mono (`font-mono`). Both ship in the `geist` package and are self-hosted (no network font request).
- **Scale:** `xs` 12/16 · `sm` 14/20 · `base` 16/24 · `lg` 18/28 · `xl` 20/28 · `2xl` 24/32 · `3xl` 30/36 · `4xl` 36/40 · `5xl` 48/52.

| Use | Class |
|---|---|
| Page title | `text-2xl font-semibold` |
| Section title | `text-lg font-medium` |
| Marketing hero | `text-4xl` (mobile) to `text-5xl` (desktop), `font-semibold` |
| Body | `text-base` on phones, `text-sm` allowed for dense desktop UI (inputs use 16px on phones to stop iOS zoom) |
| Helper text, captions | `text-sm text-muted-foreground` or `text-xs` |

Rules: two weights only (400, 500/600). Sentence case. Line length under 70 characters for prose (`max-w-prose`). No all-caps except small labels (`text-xs uppercase tracking-wide`). Plain words, no jargon.
