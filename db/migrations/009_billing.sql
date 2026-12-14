-- Metering and budgets. Money is stored in micros (millionths of a US dollar).
-- usage_events keeps workflow and run ids without foreign keys so history survives deletion.

create table usage_events (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references workspaces on delete cascade,
  workflow_id uuid,
  run_id uuid,
  kind text not null,
  quantity numeric not null check (quantity >= 0),
  cost_micros bigint not null check (cost_micros >= 0),
  price_version int not null,
  created_at timestamptz not null default now()
);
create index usage_events_ws_idx on usage_events (workspace_id, created_at);

create table workspace_budgets (
  workspace_id uuid primary key references workspaces on delete cascade,
  monthly_limit_micros bigint not null check (monthly_limit_micros >= 0),
  warn_percent int not null default 80 check (warn_percent between 1 and 100),
  paused_at timestamptz
);

create table automation_budgets (
  workspace_id uuid not null references workspaces on delete cascade,
  workflow_id uuid not null,
  monthly_limit_micros bigint not null check (monthly_limit_micros >= 0),
  warn_percent int not null default 80 check (warn_percent between 1 and 100),
  paused_at timestamptz,
  primary key (workspace_id, workflow_id),
  foreign key (workspace_id, workflow_id) references workflows (workspace_id, id) on delete cascade
);

create table credit_ledger (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references workspaces on delete cascade,
  amount_micros bigint not null,
  reason text not null check (reason in ('top_up', 'usage', 'adjustment')),
  run_id uuid,
  created_by uuid,
  created_at timestamptz not null default now()
);
create index credit_ledger_ws_idx on credit_ledger (workspace_id, created_at);

create table resource_reservations (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references workspaces on delete cascade,
  run_id uuid not null,
  reserved_micros bigint not null check (reserved_micros >= 0),
  released_micros bigint not null default 0,
  status text not null default 'held' check (status in ('held', 'released', 'settled')),
  expires_at timestamptz not null,
  unique (workspace_id, run_id),
  foreign key (workspace_id, run_id) references execution_runs (workspace_id, id) on delete cascade
);

select protect_workspace_table(t::regclass) from unnest(array[
  'usage_events', 'workspace_budgets', 'automation_budgets', 'credit_ledger', 'resource_reservations']) t;
revoke update, delete on usage_events, credit_ledger from app_user, app_worker;
