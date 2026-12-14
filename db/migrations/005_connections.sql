-- App connections. Secrets exist only encrypted, in secret_values, reached through a reference.

create table connector_catalog (
  key text primary key,
  name text not null,
  auth_type text not null check (auth_type in ('oauth', 'api_key')),
  scopes text[] not null default '{}'
);

create table workspace_connections (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references workspaces on delete cascade,
  connector_key text not null references connector_catalog,
  name text not null,
  account_label text,
  status text not null default 'connected' check (status in ('connected', 'needs_reconnect', 'revoked')),
  created_by uuid,
  created_at timestamptz not null default now(),
  last_tested_at timestamptz,
  unique (workspace_id, id)
);

-- AES-256-GCM output. The key lives in an environment variable, never in the database.
create table secret_values (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references workspaces on delete cascade,
  ciphertext bytea not null,
  iv bytea not null check (length(iv) = 12),
  auth_tag bytea not null check (length(auth_tag) = 16),
  key_version int not null default 1,
  unique (workspace_id, id)
);

create table secret_references (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references workspaces on delete cascade,
  connection_id uuid not null,
  secret_value_id uuid not null,
  kind text not null check (kind in ('access_token', 'refresh_token', 'api_key')),
  expires_at timestamptz,
  unique (workspace_id, connection_id, kind),
  foreign key (workspace_id, connection_id) references workspace_connections (workspace_id, id) on delete cascade,
  foreign key (workspace_id, secret_value_id) references secret_values (workspace_id, id) on delete cascade
);

create table oauth_states (
  workspace_id uuid not null references workspaces on delete cascade,
  state_hash text not null,
  connector_key text not null references connector_catalog,
  user_id uuid not null references users on delete cascade,
  expires_at timestamptz not null,
  primary key (workspace_id, state_hash)
);

select protect_workspace_table(t::regclass) from unnest(array[
  'workspace_connections', 'secret_values', 'secret_references', 'oauth_states']) t;

alter table connector_catalog enable row level security;
create policy read_all on connector_catalog for select using (true);
grant select on connector_catalog to app_user, app_worker;
