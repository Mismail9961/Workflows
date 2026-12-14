# Decisions

- **Plain SQL, no ORM.** The numbered migrations are the only schema definition.
- **Auth.js with email and password.** Supabase is not set up.
- **Restricted database role** for app and worker, so Row Level Security is enforced.
- **Worker is a separate process** from the same codebase.
- **Added tables:** `jobs` (worker queue) and `secret_values` (encrypted secrets, server only).
- **Templates use MVP nodes only.** Spec section 20 assumes a new-Gmail trigger, GitHub,
  database and CRM nodes. Those use webhook or schedule triggers and HTTP requests instead.
- **Pinned versions:** TypeScript 5.9 and ESLint 9, because Next's lint plugins may lag behind
  the newest majors. Tailwind 3.4, so tokens can live in `tailwind.config.ts`.
- **Light theme only.** A dark theme was not requested.
- **Product name "Automate"** is a placeholder, set in `components/layout/brand.tsx`.
