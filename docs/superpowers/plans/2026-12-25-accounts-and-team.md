# Step 3: accounts and team

**Goal:** real sign-up, login, email confirmation, password reset, workspaces, invitations and roles.
Other pages keep sample data, but need a login and the right role.

**Approach:** Auth.js with email and password. Its cookie holds a session id that is checked in
`user_sessions` on every request, so signing out a device works at once. (Considered: cookie-only
sessions, which cannot be revoked; hand-written sessions, which would drop Auth.js.)

**Rules**
- Pages call `requirePageAccess()`; server actions call `requirePermission()`; both read the role from the database.
- Links in emails hold a random token; only its SHA-256 hash is stored. Links use `APP_URL`, never the request's host.
- Sign-up and password reset never reveal whether an email has an account.
- Confirming an email also asks for the password, so nobody can pre-register someone else's address.
- One role per member. The Owner role cannot be given, changed or removed. Nobody changes their own role.

**Tasks**
- [x] Migration `011_accounts.sql`: sessions, email tokens, attempt limits, account functions
- [x] `lib/auth`, `lib/team`, `lib/email` with tests in `tests/accounts`
- [x] Sign-in pages, onboarding, invitation page
- [x] App shell, team and settings on real data; access check on every page
- [x] `pnpm check`, then a browser run-through of the whole flow
