-- How runs get started: webhooks, schedules and the events they produce.

create table webhook_endpoints (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references workspaces on delete cascade,
  workflow_id uuid not null,
  version_id uuid not null,
  node_id text not null,
  path_token_hash text not null unique,
  secret_value_id uuid,
  active boolean not null default true,
  foreign key (workspace_id, workflow_id, version_id)
    references workflow_versions (workspace_id, workflow_id, id) on delete cascade,
  foreign key (workspace_id, secret_value_id)
    references secret_values (workspace_id, id) on delete set null (secret_value_id)
);
create index webhook_endpoints_ws_idx on webhook_endpoints (workspace_id, workflow_id);

create table schedules (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references workspaces on delete cascade,
  workflow_id uuid not null,
  version_id uuid not null,
  node_id text not null,
  cron text not null,
  timezone text not null default 'UTC',
  next_run_at timestamptz not null,
  active boolean not null default true,
  foreign key (workspace_id, workflow_id, version_id)
    references workflow_versions (workspace_id, workflow_id, id) on delete cascade
);
create index schedules_ws_idx on schedules (workspace_id, workflow_id);
create index schedules_due_idx on schedules (next_run_at) where active;

create table incoming_events (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references workspaces on delete cascade,
  workflow_id uuid not null,
  source text not null check (source in ('webhook', 'schedule', 'manual')),
  payload jsonb not null default '{}',
  received_at timestamptz not null default now(),
  unique (workspace_id, id),
  foreign key (workspace_id, workflow_id) references workflows (workspace_id, id) on delete cascade
);

create table event_deduplication_keys (
  workspace_id uuid not null references workspaces on delete cascade,
  workflow_id uuid not null,
  dedup_key text not null,
  created_at timestamptz not null default now(),
  primary key (workspace_id, workflow_id, dedup_key),
  foreign key (workspace_id, workflow_id) references workflows (workspace_id, id) on delete cascade
);

select protect_workspace_table(t::regclass) from unnest(array[
  'webhook_endpoints', 'schedules', 'incoming_events', 'event_deduplication_keys']) t;

-- The worker looks for due schedules in every workspace.
create policy worker_scan on schedules for select to app_worker using (true);

-- An incoming webhook has no signed-in user; the secret path token identifies the target.
create function find_webhook(p_token_hash text)
returns table (workspace_id uuid, workflow_id uuid, version_id uuid, node_id text)
language sql stable security definer set search_path = public as
$$ select w.workspace_id, w.workflow_id, w.version_id, w.node_id
   from webhook_endpoints w where w.path_token_hash = p_token_hash and w.active $$;
revoke execute on function find_webhook(text) from public;
grant execute on function find_webhook(text) to app_user;
