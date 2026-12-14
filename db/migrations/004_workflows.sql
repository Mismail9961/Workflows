-- Workflows, their editable draft and their immutable published versions.

create table workflows (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references workspaces on delete cascade,
  name text not null check (length(name) between 1 and 120),
  status text not null default 'draft' check (status in ('draft', 'active', 'paused', 'budget_paused', 'archived')),
  active_version_id uuid,
  created_by uuid,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (workspace_id, id)
);

create table workflow_drafts (
  workflow_id uuid primary key,
  workspace_id uuid not null references workspaces on delete cascade,
  graph jsonb not null,
  revision int not null default 1,
  updated_by uuid,
  updated_at timestamptz not null default now(),
  unique (workspace_id, workflow_id),
  foreign key (workspace_id, workflow_id) references workflows (workspace_id, id) on delete cascade
);

-- published_by has no foreign key: "on delete set null" would have to update an immutable row.
create table workflow_versions (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references workspaces on delete cascade,
  workflow_id uuid not null,
  version int not null check (version > 0),
  schema_version text not null,
  graph jsonb not null,
  published_by uuid,
  published_at timestamptz not null default now(),
  unique (workspace_id, id),
  unique (workspace_id, workflow_id, id),
  unique (workspace_id, workflow_id, version),
  foreign key (workspace_id, workflow_id) references workflows (workspace_id, id) on delete cascade
);

-- The live version must belong to the same workflow.
alter table workflows add foreign key (workspace_id, id, active_version_id)
  references workflow_versions (workspace_id, workflow_id, id) on delete set null (active_version_id);

alter table prompt_sessions add foreign key (workspace_id, workflow_id)
  references workflows (workspace_id, id) on delete set null (workflow_id);

create function forbid_version_update() returns trigger language plpgsql as
$$ begin raise exception 'workflow versions are immutable'; end $$;
create trigger workflow_versions_immutable before update on workflow_versions
  for each row execute function forbid_version_update();

create table workflow_templates (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name text not null,
  description text not null,
  category text not null,
  graph jsonb not null,
  required_connections text[] not null default '{}',
  side_effects text not null,
  estimated_usage text not null
);

create table node_catalog_versions (
  node_type text not null,
  version int not null,
  name text not null,
  category text not null,
  description text not null,
  primary key (node_type, version)
);

select protect_workspace_table(t::regclass) from unnest(array[
  'workflows', 'workflow_drafts', 'workflow_versions']) t;
revoke update, delete on workflow_versions from app_user, app_worker;

alter table workflow_templates enable row level security;
alter table node_catalog_versions enable row level security;
create policy read_all on workflow_templates for select using (true);
create policy read_all on node_catalog_versions for select using (true);
grant select on workflow_templates, node_catalog_versions to app_user, app_worker;
