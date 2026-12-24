# Automation platform (MVP)

Requires Node 22.18+, pnpm 10 and Docker.

```bash
pnpm install
cp .env.example .env   # then set AUTH_SECRET: openssl rand -base64 32
pnpm db:setup   # starts Postgres, creates the tables, adds seed data
pnpm dev        # http://localhost:3000
```

`pnpm check` runs lint, type-check and tests. The tests need the database running (`pnpm db:up`)
and use their own throwaway database.

With Docker Desktop on Linux, start it first and select it: `docker context use desktop-linux`.

Emails, such as the link to confirm a new account, are printed in the terminal running `pnpm dev`.

Status: step 5 of 11. Accounts, workspaces, roles, automations and the editor are real. Runs,
publishing, connections, templates, usage and the AI builder still show sample data.
