-- Budgets that warn and stop, alerts per person, and AI suggestions for failed runs.

alter table workspace_budgets add column warned_at timestamptz; -- so each month warns once
alter table automation_budgets add column warned_at timestamptz;
create index usage_events_workflow_idx on usage_events (workspace_id, workflow_id, created_at);

alter table notifications
  add column in_app boolean not null default true, -- false when someone only wants the email
  add column subject text, -- what it is about, to avoid telling people the same thing again and again
  add column email_tries int not null default 0;
create index notifications_person_idx on notifications (workspace_id, user_id, created_at desc);
create index notifications_pending_idx on notifications (created_at) where email_status = 'pending';

-- People see and change only their own alerts, but what they do can alert others.
drop policy member_access on notifications;
create policy own_alerts on notifications to app_user
  using (workspace_id = current_workspace_id() and is_member(workspace_id) and (user_id is null or user_id = current_user_id()))
  with check (workspace_id = current_workspace_id() and is_member(workspace_id));

-- No row means: in the app and by email.
create table notification_preferences (
  workspace_id uuid not null references workspaces on delete cascade,
  user_id uuid not null references users on delete cascade,
  kind text not null check (kind in ('failed', 'approval', 'budget', 'paused')),
  in_app boolean not null,
  email boolean not null,
  primary key (workspace_id, user_id, kind)
);

create table fix_suggestions (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references workspaces on delete cascade,
  run_id uuid not null,
  node_id text not null,
  explanation text not null,
  config jsonb, -- the step's new settings; null when only a person can solve it
  status text not null default 'proposed' check (status in ('proposed', 'applied', 'dismissed')),
  created_by uuid,
  created_at timestamptz not null default now(),
  foreign key (workspace_id, run_id) references execution_runs (workspace_id, id) on delete cascade
);
create index fix_suggestions_run_idx on fix_suggestions (workspace_id, run_id, created_at desc);

select protect_workspace_table(t::regclass) from unnest(array['notification_preferences', 'fix_suggestions']) t;
