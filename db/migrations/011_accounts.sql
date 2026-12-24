-- Sign-in sessions, emailed links and attempt limits. All of it belongs to a person, not a workspace.

create table user_sessions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references users on delete cascade,
  user_agent text not null default '',
  created_at timestamptz not null default now(),
  expires_at timestamptz not null default now() + interval '30 days'
);
create index user_sessions_user_idx on user_sessions (user_id, created_at desc);
alter table user_sessions enable row level security;
create policy own_sessions on user_sessions to app_user
  using (user_id = current_user_id()) with check (user_id = current_user_id());
grant select, insert, delete on user_sessions to app_user;

-- No grants on the next two: the app reaches them only through the functions below.
create table auth_tokens (
  token_hash text primary key,
  user_id uuid not null references users on delete cascade,
  kind text not null check (kind in ('verify', 'reset')),
  expires_at timestamptz not null
);
create index auth_tokens_user_idx on auth_tokens (user_id, kind);
alter table auth_tokens enable row level security;

create table auth_attempts (
  key text not null,
  attempted_at timestamptz not null default now()
);
create index auth_attempts_key_idx on auth_attempts (key, attempted_at);
alter table auth_attempts enable row level security;

-- Records an attempt and says whether it is within the limit.
create function auth_allow_attempt(p_key text, p_max int, p_minutes int) returns boolean
language plpgsql security definer set search_path = public as $$
declare used int;
begin
  perform pg_advisory_xact_lock(hashtextextended(p_key, 0));
  delete from auth_attempts where attempted_at < now() - interval '1 day';
  select count(*) into used from auth_attempts
    where key = p_key and attempted_at > now() - make_interval(mins => p_minutes);
  if used >= p_max then return false; end if;
  insert into auth_attempts (key) values (p_key);
  return true;
end $$;

drop function auth_create_user(text, text, text);
drop function auth_find_user(text);

create function auth_find_user(p_email text)
returns table (id uuid, email text, name text, password_hash text, verified boolean)
language sql stable security definer set search_path = public as
$$ select u.id, u.email, u.name, u.password_hash, u.email_verified_at is not null
   from users u where lower(u.email) = lower(p_email) $$;

-- Returns null when the email already has a confirmed account. An unconfirmed one is replaced.
create function auth_sign_up(p_email text, p_name text, p_password_hash text) returns uuid
language sql security definer set search_path = public as
$$ insert into users (email, name, password_hash) values (p_email, p_name, p_password_hash)
   on conflict (lower(email)) do update set name = excluded.name, password_hash = excluded.password_hash
     where users.email_verified_at is null
   returning id $$;

-- A new link replaces older ones of the same kind.
create function auth_create_token(p_user uuid, p_kind text, p_hash text, p_minutes int) returns void
language sql security definer set search_path = public as $$
  delete from auth_tokens where user_id = p_user and kind = p_kind;
  insert into auth_tokens (token_hash, user_id, kind, expires_at)
    values (p_hash, p_user, p_kind, now() + make_interval(mins => p_minutes));
$$;

create function auth_token_email(p_hash text, p_kind text) returns text
language sql stable security definer set search_path = public as
$$ select u.email from auth_tokens t join users u on u.id = t.user_id
   where t.token_hash = p_hash and t.kind = p_kind and t.expires_at > now() $$;

create function auth_confirm_email(p_hash text) returns boolean
language plpgsql security definer set search_path = public as $$
declare person uuid;
begin
  delete from auth_tokens where token_hash = p_hash and kind = 'verify' and expires_at > now()
    returning user_id into person;
  update users set email_verified_at = coalesce(email_verified_at, now()) where id = person;
  return found;
end $$;

-- Following the emailed link also proves the address, so it counts as confirmation.
create function auth_reset_password(p_hash text, p_password_hash text) returns boolean
language plpgsql security definer set search_path = public as $$
declare person uuid;
begin
  delete from auth_tokens where token_hash = p_hash and kind = 'reset' and expires_at > now()
    returning user_id into person;
  if person is null then return false; end if;
  update users set password_hash = p_password_hash,
    email_verified_at = coalesce(email_verified_at, now()) where id = person;
  delete from user_sessions where user_id = person;
  delete from auth_tokens where user_id = person;
  return true;
end $$;

-- For the signed-in user. The app checks the current password first.
create function auth_change_password(p_password_hash text, p_keep_session uuid) returns void
language sql security definer set search_path = public as $$
  update users set password_hash = p_password_hash where id = current_user_id();
  delete from user_sessions where user_id = current_user_id() and id <> p_keep_session;
  delete from auth_tokens where user_id = current_user_id();
$$;

create function invitation_preview(p_token_hash text)
returns table (workspace_name text, email text, role_name text)
language sql stable security definer set search_path = public as
$$ select w.name, i.email, r.name from workspace_invitations i
   join workspaces w on w.id = i.workspace_id join roles r on r.key = i.role_key
   where i.token_hash = p_token_hash and i.accepted_at is null and i.expires_at > now() $$;

-- As before, except that someone who is already a member keeps the role they have.
create or replace function accept_invitation(p_token_hash text) returns uuid
language plpgsql security definer set search_path = public as $$
declare invite workspace_invitations; member uuid;
begin
  select i.* into invite from workspace_invitations i
    join users u on u.id = current_user_id() and lower(u.email) = lower(i.email)
    where i.token_hash = p_token_hash and i.accepted_at is null and i.expires_at > now()
    for update of i;
  if invite.id is null then raise exception 'invitation is not valid'; end if;
  insert into workspace_members (workspace_id, user_id) values (invite.workspace_id, current_user_id())
    on conflict (workspace_id, user_id) do nothing returning id into member;
  if member is not null then
    insert into member_role_assignments values (invite.workspace_id, member, invite.role_key);
  end if;
  update workspace_invitations set accepted_at = now() where id = invite.id;
  return invite.workspace_id;
end $$;

create function delete_workspace(p_workspace uuid) returns void
language plpgsql security definer set search_path = public as $$
begin
  if not exists (
    select 1 from workspace_members m
    join member_role_assignments a on a.workspace_id = m.workspace_id and a.member_id = m.id
    join role_permissions p on p.role_key = a.role_key and p.permission = 'workspace.manage'
    where m.workspace_id = p_workspace and m.user_id = current_user_id()
  ) then raise exception 'not allowed'; end if;
  delete from workspaces where id = p_workspace;
end $$;

do $$ declare f regprocedure; begin
  for f in select p.oid::regprocedure from pg_proc p where p.pronamespace = 'public'::regnamespace
    and p.proname in ('auth_allow_attempt', 'auth_find_user', 'auth_sign_up', 'auth_create_token',
      'auth_token_email', 'auth_confirm_email', 'auth_reset_password', 'auth_change_password',
      'invitation_preview', 'delete_workspace')
  loop
    execute format('revoke execute on function %s from public', f);
    execute format('grant execute on function %s to app_user', f);
  end loop;
end $$;
