# Automation platform (MVP)

Requires Node 22.18+, pnpm 10 and Docker.

```bash
pnpm install
cp .env.example .env
pnpm db:setup   # starts Postgres, creates the tables, adds seed data
pnpm dev        # http://localhost:3000
```

`pnpm check` runs lint, type-check and tests. The tests need the database running (`pnpm db:up`)
and use their own throwaway database.

With Docker Desktop on Linux, start it first and select it: `docker context use desktop-linux`.

Status: step 2 of 11. The database is in place, but the pages still show sample data and there
is no sign-in yet.
