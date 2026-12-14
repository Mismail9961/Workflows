-- Roles are fixed system data in the MVP; who holds them is per workspace.

create table roles (
  key text primary key,
  name text not null,
  description text not null
);

create table role_permissions (
  role_key text not null references roles on delete cascade,
  permission text not null,
  primary key (role_key, permission)
);

create table member_role_assignments (
  workspace_id uuid not null references workspaces on delete cascade,
  member_id uuid not null,
  role_key text not null references roles,
  primary key (workspace_id, member_id, role_key),
  foreign key (workspace_id, member_id) references workspace_members (workspace_id, id) on delete cascade
);
select protect_workspace_table('member_role_assignments');

alter table workspace_invitations add foreign key (role_key) references roles;

alter table roles enable row level security;
alter table role_permissions enable row level security;
create policy read_all on roles for select using (true);
create policy read_all on role_permissions for select using (true);
grant select on roles, role_permissions to app_user, app_worker;

create function create_workspace(p_name text, p_slug text) returns uuid
language plpgsql security definer set search_path = public as $$
declare ws uuid; member uuid;
begin
  if current_user_id() is null then raise exception 'not signed in'; end if;
  insert into workspaces (name, slug) values (p_name, p_slug) returning id into ws;
  insert into workspace_members (workspace_id, user_id) values (ws, current_user_id()) returning id into member;
  insert into member_role_assignments values (ws, member, 'owner');
  return ws;
end $$;

create function accept_invitation(p_token_hash text) returns uuid
language plpgsql security definer set search_path = public as $$
declare invite workspace_invitations; member uuid;
begin
  select i.* into invite from workspace_invitations i
    join users u on u.id = current_user_id() and lower(u.email) = lower(i.email)
    where i.token_hash = p_token_hash and i.accepted_at is null and i.expires_at > now()
    for update of i;
  if invite.id is null then raise exception 'invitation is not valid'; end if;
  insert into workspace_members (workspace_id, user_id) values (invite.workspace_id, current_user_id())
    on conflict (workspace_id, user_id) do update set user_id = excluded.user_id returning id into member;
  insert into member_role_assignments values (invite.workspace_id, member, invite.role_key)
    on conflict do nothing;
  update workspace_invitations set accepted_at = now() where id = invite.id;
  return invite.workspace_id;
end $$;

revoke execute on function create_workspace(text, text), accept_invitation(text) from public;
grant execute on function create_workspace(text, text), accept_invitation(text) to app_user;
