-- The shared worker pool, per-workspace limits and where each run was placed.

create table managed_worker_pools (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  pool_type text not null check (pool_type in ('shared', 'dedicated', 'sandbox')),
  region text not null,
  max_concurrency int not null check (max_concurrency > 0),
  status text not null default 'ready' check (status in ('ready', 'draining', 'offline'))
);

create table workspace_execution_policies (
  workspace_id uuid primary key references workspaces on delete cascade,
  placement text not null default 'automatic' check (placement in ('automatic', 'shared')),
  max_concurrent_runs int not null default 5,
  max_run_seconds int not null default 300,
  max_run_memory_mb int not null default 256,
  max_run_cost_micros bigint not null default 1000000
);

create table workflow_resource_profiles (
  workspace_id uuid not null references workspaces on delete cascade,
  version_id uuid not null,
  runtime_class text not null default 'standard' check (runtime_class in ('standard', 'long_wait')),
  max_seconds int not null,
  memory_mb int not null,
  max_cost_micros bigint not null,
  primary key (workspace_id, version_id),
  foreign key (workspace_id, version_id) references workflow_versions (workspace_id, id) on delete cascade
);

create table execution_placements (
  workspace_id uuid not null references workspaces on delete cascade,
  run_id uuid not null,
  pool_id uuid not null references managed_worker_pools,
  reason text not null default 'shared_default',
  reserved_micros bigint not null default 0,
  actual_micros bigint,
  primary key (workspace_id, run_id),
  foreign key (workspace_id, run_id) references execution_runs (workspace_id, id) on delete cascade
);

select protect_workspace_table(t::regclass) from unnest(array[
  'workspace_execution_policies', 'workflow_resource_profiles', 'execution_placements']) t;
-- Limits are set by the platform, not by workspace members.
revoke insert, update, delete on workspace_execution_policies from app_user, app_worker;

alter table managed_worker_pools enable row level security;
create policy read_all on managed_worker_pools for select using (true);
grant select on managed_worker_pools to app_user, app_worker;
