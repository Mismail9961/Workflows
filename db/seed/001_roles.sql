-- Default roles. Matches the permission table on the Team page.
insert into roles (key, name, description) values
  ('owner', 'Owner', 'Full control, including deleting the workspace.'),
  ('admin', 'Admin', 'Manages people, connections, budgets and automations.'),
  ('builder', 'Builder', 'Creates, tests and publishes automations.'),
  ('operator', 'Operator', 'Watches runs, retries them and answers approvals.'),
  ('viewer', 'Viewer', 'Can look, but not change anything.')
on conflict (key) do update set name = excluded.name, description = excluded.description;

delete from role_permissions;
insert into role_permissions (role_key, permission)
select role_key, permission from (values
  ('workflow.view', array['owner','admin','builder','operator','viewer']),
  ('run.view', array['owner','admin','builder','operator','viewer']),
  ('approval.review', array['owner','admin','operator']),
  ('run.execute', array['owner','admin','builder','operator']),
  ('run.cancel', array['owner','admin','builder','operator']),
  ('run.pause', array['owner','admin','builder','operator']),
  ('run.resume', array['owner','admin','builder','operator']),
  ('workflow.create', array['owner','admin','builder']),
  ('workflow.edit', array['owner','admin','builder']),
  ('workflow.delete', array['owner','admin','builder']),
  ('workflow.test', array['owner','admin','builder']),
  ('workflow.publish', array['owner','admin','builder']),
  ('workflow.rollback', array['owner','admin','builder']),
  ('secret.connect', array['owner','admin']),
  ('secret.revoke', array['owner','admin']),
  ('billing.manage', array['owner','admin']),
  ('team.manage', array['owner','admin']),
  ('workspace.manage', array['owner'])
) as grants (permission, role_keys), unnest(role_keys) as role_key;
