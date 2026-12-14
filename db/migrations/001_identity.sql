-- Identity and tenancy, plus the helpers every later file uses for Row Level Security.

-- The app sets these two values at the start of each transaction (lib/db/client.ts).
create function current_user_id() returns uuid language sql stable as
$$ select nullif(current_setting('app.user_id', true), '')::uuid $$;

create function current_workspace_id() returns uuid language sql stable as
$$ select nullif(current_setting('app.workspace_id', true), '')::uuid $$;

create table users (
  id uuid primary key default gen_random_uuid(),
  email text not null,
  name text not null,
  password_hash text not null,
  email_verified_at timestamptz,
  created_at timestamptz not null default now()
);
create unique index users_email_key on users (lower(email));

create table workspaces (
  id uuid primary key default gen_random_uuid(),
  name text not null check (length(name) between 1 and 80),
  slug text not null unique,
  created_at timestamptz not null default now()
);

create table workspace_members (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references workspaces on delete cascade,
  user_id uuid not null references users on delete cascade,
  created_at timestamptz not null default now(),
  unique (workspace_id, id),
  unique (workspace_id, user_id)
);
create index workspace_members_user_idx on workspace_members (user_id);

create table workspace_invitations (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references workspaces on delete cascade,
  email text not null,
  role_key text not null,
  token_hash text not null unique,
  invited_by uuid references users on delete set null,
  expires_at timestamptz not null,
  accepted_at timestamptz,
  created_at timestamptz not null default now()
);
create index workspace_invitations_ws_idx on workspace_invitations (workspace_id, created_at);

-- security definer: policies can ask about membership without recursing into themselves.
create function is_member(ws uuid) returns boolean
language sql stable security definer set search_path = public as
$$ select exists (select 1 from workspace_members where workspace_id = ws and user_id = current_user_id()) $$;

-- Standard isolation for a table with a workspace_id column.
create function protect_workspace_table(t regclass) returns void language plpgsql as $$
begin
  execute format('alter table %s enable row level security', t);
  execute format('create policy member_access on %s to app_user
    using (workspace_id = current_workspace_id() and is_member(workspace_id))
    with check (workspace_id = current_workspace_id() and is_member(workspace_id))', t);
  execute format('create policy worker_access on %s to app_worker
    using (workspace_id = current_workspace_id())
    with check (workspace_id = current_workspace_id())', t);
  execute format('grant select, insert, update, delete on %s to app_user, app_worker', t);
end $$;

select protect_workspace_table('workspace_members');
select protect_workspace_table('workspace_invitations');
create policy own_memberships on workspace_members for select to app_user
  using (user_id = current_user_id());

alter table workspaces enable row level security;
create policy member_read on workspaces for select to app_user using (is_member(id));
create policy member_update on workspaces for update to app_user
  using (id = current_workspace_id() and is_member(id));
create policy worker_read on workspaces for select to app_worker using (id = current_workspace_id());
grant select, update (name) on workspaces to app_user;
grant select on workspaces to app_worker;

alter table users enable row level security;
create policy visible_users on users for select to app_user using (
  id = current_user_id() or exists (
    select 1 from workspace_members m
    where m.user_id = users.id and m.workspace_id = current_workspace_id() and is_member(m.workspace_id)));
create policy update_self on users for update to app_user using (id = current_user_id());
create policy worker_read on users for select to app_worker using (exists (
  select 1 from workspace_members m where m.user_id = users.id and m.workspace_id = current_workspace_id()));
-- password_hash is deliberately not granted: only auth_find_user() returns it.
grant select (id, email, name, email_verified_at, created_at), update (name) on users to app_user;
grant select (id, email, name) on users to app_worker;

create function auth_find_user(p_email text)
returns table (id uuid, email text, name text, password_hash text)
language sql stable security definer set search_path = public as
$$ select u.id, u.email, u.name, u.password_hash from users u where lower(u.email) = lower(p_email) $$;

create function auth_create_user(p_email text, p_name text, p_password_hash text) returns uuid
language sql security definer set search_path = public as
$$ insert into users (email, name, password_hash) values (p_email, p_name, p_password_hash) returning id $$;

revoke execute on function auth_find_user(text), auth_create_user(text, text, text) from public;
grant execute on function auth_find_user(text), auth_create_user(text, text, text) to app_user;
