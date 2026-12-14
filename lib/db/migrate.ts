import { readdirSync, readFileSync } from "node:fs";
import postgres from "postgres";

const DIR = "db/migrations";

/** Creates the restricted role named in a connection URL, with that URL's password. */
async function ensureRole(sql: postgres.Sql, url: string) {
  const { username, password } = new URL(url);
  if (!/^[a-z_]+$/.test(username)) throw new Error(`Unexpected database role name: ${username}`);
  const secret = decodeURIComponent(password).replaceAll("'", "''");
  const [existing] = await sql`select 1 from pg_roles where rolname = ${username}`;
  const verb = existing ? "alter" : "create";
  await sql.unsafe(`${verb} role ${username} login nobypassrls password '${secret}'`);
}

export async function migrate(adminUrl: string, roleUrls: string[]) {
  const sql = postgres(adminUrl, { max: 1, onnotice: () => {} });
  try {
    for (const url of roleUrls) await ensureRole(sql, url);
    await sql`create table if not exists schema_migrations (
      name text primary key, applied_at timestamptz not null default now())`;
    await sql`alter table schema_migrations enable row level security`;
    const done = new Set((await sql`select name from schema_migrations`).map((row) => row.name));
    const applied: string[] = [];
    for (const name of readdirSync(DIR).filter((f) => f.endsWith(".sql")).sort()) {
      if (done.has(name)) continue;
      await sql.begin(async (tx) => {
        await tx.unsafe(readFileSync(`${DIR}/${name}`, "utf8"));
        await tx`insert into schema_migrations (name) values (${name})`;
      });
      applied.push(name);
    }
    return applied;
  } finally {
    await sql.end();
  }
}
