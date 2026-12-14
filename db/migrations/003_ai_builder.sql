-- AI builder conversations. Composite foreign keys stop rows pointing into another workspace.

create table prompt_sessions (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references workspaces on delete cascade,
  workflow_id uuid,
  created_by uuid,
  status text not null default 'collecting' check (status in ('collecting', 'planning', 'generated', 'abandoned')),
  plan jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (workspace_id, id)
);

create table prompt_messages (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references workspaces on delete cascade,
  session_id uuid not null,
  role text not null check (role in ('user', 'assistant')),
  content text not null,
  created_at timestamptz not null default now(),
  foreign key (workspace_id, session_id) references prompt_sessions (workspace_id, id) on delete cascade
);
create index prompt_messages_ws_idx on prompt_messages (workspace_id, session_id, created_at);

create table requirement_checklists (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references workspaces on delete cascade,
  session_id uuid not null,
  items jsonb not null default '[]',
  updated_at timestamptz not null default now(),
  unique (workspace_id, session_id),
  foreign key (workspace_id, session_id) references prompt_sessions (workspace_id, id) on delete cascade
);

create table ai_model_preferences (
  workspace_id uuid primary key references workspaces on delete cascade,
  provider text not null default 'anthropic' check (provider in ('anthropic', 'openai', 'gemini')),
  model text,
  allow_fallback boolean not null default false
);

create table ai_usage_ledger (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references workspaces on delete cascade,
  session_id uuid,
  provider text not null,
  model text not null,
  input_tokens int not null check (input_tokens >= 0),
  output_tokens int not null check (output_tokens >= 0),
  cost_micros bigint not null check (cost_micros >= 0),
  price_version int not null,
  created_at timestamptz not null default now()
);
create index ai_usage_ledger_ws_idx on ai_usage_ledger (workspace_id, created_at);

select protect_workspace_table(t::regclass) from unnest(array[
  'prompt_sessions', 'prompt_messages', 'requirement_checklists', 'ai_model_preferences', 'ai_usage_ledger']) t;
revoke update, delete on ai_usage_ledger from app_user, app_worker;
