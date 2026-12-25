-- One AI answer at a time per conversation, and AI use of runs next to that of the builder.
alter table prompt_sessions add column busy_until timestamptz;
create index prompt_sessions_ws_idx on prompt_sessions (workspace_id, created_by, updated_at desc);
alter table ai_usage_ledger add column run_id uuid;
