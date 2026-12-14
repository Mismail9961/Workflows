import type postgres from "postgres";

export type DbContext = { userId?: string; workspaceId?: string };

/** Runs queries in one transaction that Row Level Security limits to this user and workspace. */
export function withContext<T>(
  sql: postgres.Sql,
  context: DbContext,
  run: (tx: postgres.TransactionSql) => Promise<T>,
) {
  return sql.begin(async (tx) => {
    await tx`select set_config('app.user_id', ${context.userId ?? ""}, true),
                    set_config('app.workspace_id', ${context.workspaceId ?? ""}, true)`;
    return run(tx);
  });
}
