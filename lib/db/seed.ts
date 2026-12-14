import { readdirSync, readFileSync } from "node:fs";
import postgres from "postgres";

const DIR = "db/seed";

type Template = {
  slug: string; name: string; description: string; category: string;
  requiredConnections: string[]; sideEffects: string; estimatedUsage: string; graph: postgres.JSONValue;
};

export function readTemplates(): Template[] {
  return readdirSync(`${DIR}/templates`).sort()
    .map((file) => JSON.parse(readFileSync(`${DIR}/templates/${file}`, "utf8")) as Template);
}

/** Safe to run again: everything is inserted or updated in place. */
export async function seed(adminUrl: string) {
  const sql = postgres(adminUrl, { max: 1, onnotice: () => {} });
  try {
    await sql.begin(async (tx) => {
      for (const name of readdirSync(DIR).filter((f) => f.endsWith(".sql")).sort()) {
        await tx.unsafe(readFileSync(`${DIR}/${name}`, "utf8"));
      }
      for (const t of readTemplates()) {
        const row = {
          slug: t.slug, name: t.name, description: t.description, category: t.category,
          graph: tx.json(t.graph), required_connections: t.requiredConnections,
          side_effects: t.sideEffects, estimated_usage: t.estimatedUsage,
        };
        await tx`insert into workflow_templates ${tx(row)}
          on conflict (slug) do update set ${tx(row)}`;
      }
    });
  } finally {
    await sql.end();
  }
}
