# Orqly

An AI automation platform (MVP): describe a task, check the steps, then publish it.

Requires Node 22.18+, pnpm 10 and Docker.

```bash
pnpm install
cp .env.example .env   # then set AUTH_SECRET and SECRETS_KEY: openssl rand -base64 32
pnpm db:setup   # starts Postgres, creates the tables, adds seed data
pnpm dev        # http://localhost:3000, plus the worker that carries out runs
```

`pnpm check` runs lint, type-check and tests. The tests need the database running (`pnpm db:up`)
and use their own throwaway database.

With Docker Desktop on Linux, start it first and select it: `docker context use desktop-linux`.

Emails, such as the link to confirm a new account, are printed in the terminal running `pnpm dev`.

The AI builder and the "Ask AI" step use Google Gemini. Create a free key at https://aistudio.google.com/apikey and set
`GEMINI_API_KEY` in `.env`. On the free plan Google may use what is sent to improve its products, so use made-up data only.

## Connecting Google and Slack

Accounts are stored encrypted with `SECRETS_KEY` in `.env` (make one with `openssl rand -base64 32`). Keep it safe: without it,
every account has to be connected again. Services with an API key work without any other setup.

**Google** (free): at https://console.cloud.google.com create a project, then
1. Turn on the Gmail API and the Google Sheets API.
2. Set up the consent screen as External and add your own address as a test user.
3. Create an OAuth client of the type "Web application" with the redirect address `http://localhost:3000/api/connections/google/callback`.
4. Put its id and secret in `.env` as `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET`, then restart `pnpm dev`.

While the Google app is in "Testing", Google ends access after 7 days, so you have to reconnect every week.

**Slack** (free): at https://api.slack.com/apps create an app from scratch, then
1. Under "OAuth & Permissions", add the bot scopes `chat:write` and `chat:write.public`.
2. Add the redirect address. Slack only accepts `https`, so the app must run on an https address, also while developing.
   Set `APP_URL` to that address and use `<APP_URL>/api/connections/slack/callback`. Update the Google redirect address to match.
3. Put the client id and secret in `.env` as `SLACK_CLIENT_ID` and `SLACK_CLIENT_SECRET`, then restart `pnpm dev`.

## Webhooks

A published automation that starts with a webhook has its own secret address, shown on its page. Other apps send JSON there with POST.
An `Idempotency-Key` header stops the same event from running twice. On your own computer the address only works from that computer.

Status: step 11 of 11. Accounts, workspaces, roles, automations, the editor, test runs, run history, approvals, the
AI builder, connections, publishing, budgets, alerts and suggested fixes and templates are real.
Alert emails are printed by the worker until an email service is set up.

The Contact page shows `CONTACT_EMAIL` from `.env`. It is read when the site is built, so build again after changing it.
