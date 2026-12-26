# How workspaces are kept apart

The table map is in [`db/README.md`](../db/README.md).

- The web app connects as `app_user` and the worker as `app_worker`. Neither can bypass
  Row Level Security. Only the migrate and seed scripts use the owner account.
- Query inside `withContext(sql, { userId, workspaceId }, ...)` (`lib/db/client.ts`).
  Without it, every workspace table looks empty.
- `app_user` needs both the workspace and membership of it. `app_worker` needs the workspace.
  The worker can also read `jobs`, `schedules` and `notifications` across workspaces, and takes jobs with `claim_job()`.
- Foreign keys include `workspace_id`, so a row cannot point into another workspace.
- Row Level Security separates workspaces. It does not check roles: that is the app's job
  (`requirePermission()` in `lib/auth/session.ts`).
- A new workspace table needs `select protect_workspace_table('name');` and an index starting
  with `workspace_id`. `tests/isolation` fails otherwise, and needs a fixture row for it.
