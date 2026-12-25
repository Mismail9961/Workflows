-- What step 8 needs to connect accounts, renew their access and use keys only where they belong.

alter table workspace_connections
  add column external_id text, -- the account at the other service, so connecting it again updates it
  add column settings jsonb not null default '{}'; -- nothing secret: the address a key may be sent to and its header
create unique index workspace_connections_account_idx on workspace_connections (workspace_id, connector_key, external_id)
  where status <> 'revoked';

-- Set when an existing connection is being reconnected.
alter table oauth_states add column connection_id uuid;
alter table oauth_states add foreign key (workspace_id, connection_id)
  references workspace_connections (workspace_id, id) on delete cascade;
