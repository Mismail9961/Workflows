# Database map

PostgreSQL, plain SQL. Each migration is the schema definition for its domain.

| File | Tables | Depends on |
|---|---|---|
| `001_identity` | users, workspaces, workspace_members, workspace_invitations | nothing |
| `002_permissions` | roles, role_permissions, member_role_assignments | members |
| `003_ai_builder` | prompt_sessions, prompt_messages, requirement_checklists, ai_model_preferences, ai_usage_ledger | workspaces |
| `004_workflows` | workflows, workflow_drafts, workflow_versions, workflow_templates, node_catalog_versions | workspaces |
| `005_connections` | connector_catalog, workspace_connections, secret_values, secret_references, oauth_states | users |
| `006_triggers` | webhook_endpoints, schedules, incoming_events, event_deduplication_keys | workflows, versions, secrets |
| `007_execution` | execution_runs, execution_steps, execution_logs, approval_requests, jobs | workflows, versions, events |
| `008_managed_cloud` | managed_worker_pools, workspace_execution_policies, workflow_resource_profiles, execution_placements | versions, runs |
| `009_billing` | usage_events, workspace_budgets, automation_budgets, credit_ledger, resource_reservations | workflows, runs |
| `010_operations` | notifications, audit_logs, data_retention_policies | users |
| `011_accounts` | user_sessions, auth_tokens, auth_attempts (per person, not per workspace) | users |
| `012_runs` | no new tables: columns and `claim_job()` for the worker | runs, jobs |
| `013_ai` to `015_publishing` | no new tables: columns and functions for AI, connections and publishing | sessions, connections, triggers |
| `016_budgets_alerts` | notification_preferences, fix_suggestions | budgets, notifications, runs |
| `017_retention` | no new tables: `delete_old_run_data()` for the worker | runs, retention policies |

`seed/` holds the default roles, the step and app catalogs, and six templates.

Global tables without `workspace_id` (read-only to the app): roles, role_permissions,
workflow_templates, node_catalog_versions, connector_catalog, managed_worker_pools.
