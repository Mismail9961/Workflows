-- Notifications, the audit trail and how long data is kept.

create table notifications (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references workspaces on delete cascade,
  user_id uuid references users on delete cascade, -- null means everyone in the workspace
  kind text not null,
  title text not null,
  body text not null,
  link text,
  read_at timestamptz,
  email_status text not null default 'none' check (email_status in ('none', 'pending', 'sent', 'failed')),
  created_at timestamptz not null default now()
);
create index notifications_ws_idx on notifications (workspace_id, created_at desc);

create table audit_logs (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references workspaces on delete cascade,
  actor_id uuid,
  action text not null,
  target_type text not null,
  target_id text,
  details jsonb not null default '{}',
  created_at timestamptz not null default now()
);
create index audit_logs_ws_idx on audit_logs (workspace_id, created_at desc);

create table data_retention_policies (
  workspace_id uuid primary key references workspaces on delete cascade,
  run_history_days int not null default 30 check (run_history_days > 0),
  run_data_days int not null default 7 check (run_data_days > 0)
);

select protect_workspace_table(t::regclass) from unnest(array[
  'notifications', 'audit_logs', 'data_retention_policies']) t;
revoke update, delete on audit_logs from app_user, app_worker;

-- The worker sends pending emails for every workspace.
create policy worker_scan on notifications for select to app_worker using (true);
