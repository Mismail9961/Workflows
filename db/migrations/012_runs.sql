-- What the worker needs to pause and continue runs. Each run has exactly one job.

alter table execution_runs
  add column active_ms int not null default 0, -- time spent working; waiting does not count
  add column created_by uuid;
alter table execution_steps
  add column port text, -- the path a finished step took
  add column resume_at timestamptz; -- when a wait, a retry or an unanswered approval is due
alter table jobs add constraint jobs_one_per_run unique (workspace_id, run_id);
create index execution_runs_workflow_idx on execution_runs (workspace_id, workflow_id, created_at desc);

-- Hands out the next due run. Workspaces with fewer runs in progress go first, and none exceeds its limit.
-- A job whose worker has not reported for a minute is handed out again.
create function claim_job(p_token text) returns table (id uuid, workspace_id uuid, run_id uuid)
language plpgsql security definer set search_path = public as $$
begin
  perform pg_advisory_xact_lock(hashtext('claim_job')); -- so two workers cannot pass the limit together
  return query
  with busy as (
    select j.workspace_id as ws, count(*) as runs from jobs j
    where j.status = 'running' and j.locked_at > now() - interval '1 minute' group by 1
  ), pick as (
    select j.id from jobs j
    left join busy b on b.ws = j.workspace_id
    left join workspace_execution_policies p on p.workspace_id = j.workspace_id
    where ((j.status = 'queued' and j.run_at <= now()) or (j.status = 'running' and j.locked_at <= now() - interval '1 minute'))
      and coalesce(b.runs, 0) < coalesce(p.max_concurrent_runs, 5)
    order by coalesce(b.runs, 0), j.run_at limit 1
    for update of j skip locked
  )
  update jobs j set status = 'running', locked_at = now(), locked_by = p_token, attempts = j.attempts + 1
  from pick where j.id = pick.id
  returning j.id, j.workspace_id, j.run_id;
end $$;
revoke execute on function claim_job(text) from public;
grant execute on function claim_job(text) to app_worker;
drop policy worker_claim on jobs; -- claim_job() is the only way to touch another workspace's queue
