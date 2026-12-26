-- Old runs are cleaned up: first what went through them, later the run itself. Costs and the audit log stay.
alter table execution_runs add column data_deleted_at timestamptz;
create index execution_runs_finished_idx on execution_runs (finished_at) where finished_at is not null;

-- For the worker, across workspaces. Returns how many runs it handled, so the caller can go on until nothing is left.
create function delete_old_run_data(p_batch int default 500) returns int
language plpgsql security definer set search_path = public as $$
declare old uuid[]; stale uuid[];
begin
  select array_agg(id) into old from (
    select r.id from execution_runs r left join data_retention_policies p on p.workspace_id = r.workspace_id
    where r.finished_at < now() - make_interval(days => coalesce(p.run_history_days, 30))
    limit p_batch for update of r skip locked) x;
  delete from incoming_events e using execution_runs r where r.id = any(old) and e.workspace_id = r.workspace_id and e.id = r.event_id;
  delete from execution_runs where id = any(old);

  select array_agg(id) into stale from (
    select r.id from execution_runs r left join data_retention_policies p on p.workspace_id = r.workspace_id
    where r.data_deleted_at is null and r.finished_at < now() - make_interval(days => coalesce(p.run_data_days, 7))
    limit p_batch for update of r skip locked) x;
  update incoming_events e set payload = '{}' from execution_runs r where r.id = any(stale) and e.workspace_id = r.workspace_id and e.id = r.event_id;
  update execution_steps s set input = null, output = null from execution_runs r where r.id = any(stale) and s.workspace_id = r.workspace_id and s.run_id = r.id;
  delete from execution_logs l using execution_runs r where r.id = any(stale) and l.workspace_id = r.workspace_id and l.run_id = r.id;
  update approval_requests a set details = jsonb_build_object('message', 'The details of this request were deleted.')
    from execution_runs r where r.id = any(stale) and a.workspace_id = r.workspace_id and a.run_id = r.id;
  update execution_runs set data_deleted_at = now() where id = any(stale);
  return coalesce(cardinality(old), 0) + coalesce(cardinality(stale), 0);
end $$;
revoke execute on function delete_old_run_data(int) from public;
grant execute on function delete_old_run_data(int) to app_worker;
