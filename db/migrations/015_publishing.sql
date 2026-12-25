-- Starting published automations: one webhook address and one schedule per automation.

alter table webhook_endpoints add constraint webhook_endpoints_one_per_workflow unique (workspace_id, workflow_id);
alter table schedules add constraint schedules_one_per_workflow unique (workspace_id, workflow_id);

-- Webhooks are only stored when they arrive. The worker turns them into runs.
alter table incoming_events add column pending boolean not null default false;
create index incoming_events_pending_idx on incoming_events (workspace_id, received_at) where pending;

drop function find_webhook(text);

-- The sender is not signed in: the secret address decides which automation it is for, and nothing is returned about it.
create function receive_webhook(p_token_hash text, p_payload jsonb, p_key text) returns text
language plpgsql security definer set search_path = public as $$
declare
  hook record;
  waiting int;
begin
  select h.workspace_id as ws, h.workflow_id as wf into hook from webhook_endpoints h
    join workflows w on w.workspace_id = h.workspace_id and w.id = h.workflow_id and w.status = 'active'
    where h.path_token_hash = p_token_hash and h.active;
  if not found then return 'unknown'; end if;
  select count(*) into waiting from incoming_events e where e.workspace_id = hook.ws and e.pending;
  if waiting >= 100 then return 'busy'; end if;
  if p_key is not null then
    delete from event_deduplication_keys k where k.workspace_id = hook.ws and k.workflow_id = hook.wf and k.created_at < now() - interval '3 days';
    insert into event_deduplication_keys (workspace_id, workflow_id, dedup_key) values (hook.ws, hook.wf, p_key) on conflict do nothing;
    if not found then return 'duplicate'; end if;
  end if;
  insert into incoming_events (workspace_id, workflow_id, source, payload, pending) values (hook.ws, hook.wf, 'webhook', p_payload, true);
  return 'received';
end $$;
revoke execute on function receive_webhook(text, jsonb, text) from public;
grant execute on function receive_webhook(text, jsonb, text) to app_user;

-- The oldest waiting event of each workspace, so a busy workspace cannot hold up the others. Contents are not shown.
create function pending_events() returns table (id uuid, workspace_id uuid)
language sql stable security definer set search_path = public as
$$ select distinct on (e.workspace_id) e.id, e.workspace_id from incoming_events e where e.pending order by e.workspace_id, e.received_at, e.id $$;
revoke execute on function pending_events() from public;
grant execute on function pending_events() to app_worker;
