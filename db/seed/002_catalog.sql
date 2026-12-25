insert into node_catalog_versions (node_type, version, name, category, description) values
  ('trigger.webhook', 1, 'Webhook', 'Triggers', 'Starts when another app sends data.'),
  ('trigger.schedule', 1, 'Schedule', 'Triggers', 'Starts at set times.'),
  ('trigger.manual', 1, 'Manual start', 'Triggers', 'Starts when you press Run.'),
  ('http.request', 1, 'HTTP request', 'Apps', 'Calls any web address.'),
  ('gmail.send', 1, 'Send email', 'Apps', 'Sends an email with Gmail.'),
  ('slack.message', 1, 'Slack message', 'Apps', 'Posts a message to Slack.'),
  ('sheets.append_row', 1, 'Add a sheet row', 'Apps', 'Adds a row to Google Sheets.'),
  ('logic.if', 1, 'If / else', 'Logic', 'Takes one of two paths.'),
  ('logic.switch', 1, 'Switch', 'Logic', 'Takes one of several paths.'),
  ('logic.delay', 1, 'Wait', 'Logic', 'Pauses before the next step.'),
  ('approval', 1, 'Approval', 'Logic', 'Waits for a person to say yes.'),
  ('data.transform', 1, 'Change data', 'Data', 'Renames and reshapes fields.'),
  ('ai.model', 1, 'Ask AI', 'AI', 'Sends text to an AI model.')
on conflict (node_type, version) do update
  set name = excluded.name, category = excluded.category, description = excluded.description;

insert into connector_catalog (key, name, auth_type, scopes) values
  ('google', 'Google (Gmail and Sheets)', 'oauth', array[
    'https://www.googleapis.com/auth/gmail.send', 'https://www.googleapis.com/auth/spreadsheets']),
  ('slack', 'Slack', 'oauth', array['chat:write', 'chat:write.public']),
  ('http', 'Web service with an API key', 'api_key', '{}')
on conflict (key) do update
  set name = excluded.name, auth_type = excluded.auth_type, scopes = excluded.scopes;

insert into managed_worker_pools (name, pool_type, region, max_concurrency)
values ('shared-default', 'shared', 'local', 10)
on conflict (name) do nothing;
