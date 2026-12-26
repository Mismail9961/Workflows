import postgres from "postgres";
import { withContext, type DbContext } from "./client";
import { requireEnv } from "@/lib/env";

// Kept on globalThis so hot reload in development does not open a new pool each time.
const store = globalThis as typeof globalThis & { appSql?: postgres.Sql };

/** The web app's connection, as the restricted app_user role. */
export function db(): postgres.Sql {
  return (store.appSql ??= postgres(requireEnv("DATABASE_URL"), { max: 10, onnotice: () => {} }));
}

export function dbAs<T>(context: DbContext, run: (tx: postgres.TransactionSql) => Promise<T>) {
  return withContext(db(), context, run);
}
