-- Runs, their steps and logs, approvals, and the worker's job queue.

create table execution_runs (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references workspaces on delete cascade,
  workflow_id uuid not null,
  version_id uuid,
  draft_graph jsonb, -- test runs execute a snapshot of the draft
  event_id uuid,
  mode text not null check (mode in ('mock', 'live')),
  trigger_source text not null check (trigger_source in ('webhook', 'schedule', 'manual', 'test')),
  status text not null default 'queued' check (status in ('queued', 'validating', 'running', 'waiting',
    'approval_required', 'succeeded', 'failed', 'cancelled', 'paused', 'budget_paused', 'timed_out', 'partially_succeeded')),
  error jsonb,
  cost_micros bigint not null default 0,
  created_at timestamptz not null default now(),
  started_at timestamptz,
  finished_at timestamptz,
  unique (workspace_id, id),
  check (version_id is not null or draft_graph is not null),
  foreign key (workspace_id, workflow_id) references workflows (workspace_id, id) on delete cascade,
  foreign key (workspace_id, workflow_id, version_id)
    references workflow_versions (workspace_id, workflow_id, id) on delete cascade,
  foreign key (workspace_id, event_id) references incoming_events (workspace_id, id) on delete set null (event_id)
);
create index execution_runs_ws_idx on execution_runs (workspace_id, created_at desc);

create table execution_steps (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references workspaces on delete cascade,
  run_id uuid not null,
  node_id text not null,
  node_type text not null,
  attempt int not null default 1,
  status text not null default 'pending' check (status in ('pending', 'running', 'waiting', 'retrying',
    'succeeded', 'failed', 'skipped', 'approval_required', 'cancelled')),
  input jsonb,
  output jsonb,
  error jsonb,
  idempotency_key text not null,
  started_at timestamptz,
  finished_at timestamptz,
  unique (workspace_id, id),
  unique (workspace_id, idempotency_key),
  unique (workspace_id, run_id, node_id, attempt),
  foreign key (workspace_id, run_id) references execution_runs (workspace_id, id) on delete cascade
);

create table execution_logs (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references workspaces on delete cascade,
  run_id uuid not null,
  step_id uuid,
  level text not null check (level in ('info', 'warn', 'error')),
  message text not null, -- redacted before insert
  created_at timestamptz not null default now(),
  foreign key (workspace_id, run_id) references execution_runs (workspace_id, id) on delete cascade,
  foreign key (workspace_id, step_id) references execution_steps (workspace_id, id) on delete cascade
);
create index execution_logs_ws_idx on execution_logs (workspace_id, run_id, created_at);

create table approval_requests (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references workspaces on delete cascade,
  run_id uuid not null,
  node_id text not null,
  details jsonb not null default '{}',
  status text not null default 'pending' check (status in ('pending', 'approved', 'rejected', 'expired')),
  requested_at timestamptz not null default now(),
  expires_at timestamptz not null,
  decided_by uuid,
  decided_at timestamptz,
  foreign key (workspace_id, run_id) references execution_runs (workspace_id, id) on delete cascade
);
create index approval_requests_ws_idx on approval_requests (workspace_id, status);

create table jobs (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references workspaces on delete cascade,
  run_id uuid not null,
  node_id text,
  status text not null default 'queued' check (status in ('queued', 'running', 'done', 'failed')),
  run_at timestamptz not null default now(),
  attempts int not null default 0,
  locked_at timestamptz,
  locked_by text,
  foreign key (workspace_id, run_id) references execution_runs (workspace_id, id) on delete cascade
);
create index jobs_ws_idx on jobs (workspace_id, status);
create index jobs_due_idx on jobs (run_at) where status = 'queued';

select protect_workspace_table(t::regclass) from unnest(array[
  'execution_runs', 'execution_steps', 'execution_logs', 'approval_requests', 'jobs']) t;

-- The worker claims queued jobs from every workspace, then switches into that workspace.
create policy worker_scan on jobs for select to app_worker using (true);
create policy worker_claim on jobs for update to app_worker using (true);
