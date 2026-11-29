import { createHash } from "node:crypto";
import { readdir, readFile } from "node:fs/promises";
import pg from "pg";
import { assertLocalDatabaseTarget } from "@serrian/database";

async function main() {
  const action = process.argv[2];
  if (action !== "check" && action !== "migrate") throw new Error("Usage: database.ts check|migrate");
  const rawUrl = process.env.DATABASE_URL ?? "";
  const target = assertLocalDatabaseTarget(rawUrl, process.env.RPG_DATABASE_SCOPE);
  console.log(`Database target: ${target.hostname}:${target.port}${target.pathname}; role serrian_rpg_maker; local only.`);
  const client = new pg.Client({ connectionString: rawUrl, connectionTimeoutMillis: 3000, statement_timeout: 10000 });
  try {
    await client.connect();
    const identity = await client.query<{ database: string; role: string }>("SELECT current_database() AS database, current_user AS role");
    if (identity.rows[0]?.database !== "serrian_rpg_maker_dev" || identity.rows[0]?.role !== "serrian_rpg_maker") throw new Error("Database identity mismatch.");
    if (action === "check") {
      console.log("Dedicated database identity and read probe passed. No migration applied.");
      return;
    }
    await client.query("BEGIN");
    try {
      await client.query("SELECT pg_advisory_xact_lock(734105, 1)");
      const tables = await client.query<{ tablename: string }>("SELECT tablename FROM pg_tables WHERE schemaname = 'public'");
      if (tables.rows.some(({ tablename }) => !["_rpg_migrations", "foundation_metadata"].includes(tablename))) throw new Error("Unexpected existing tables; refusing foundation migration.");
      await client.query("CREATE TABLE IF NOT EXISTS _rpg_migrations (name text PRIMARY KEY, sha256 text NOT NULL, applied_at timestamptz NOT NULL DEFAULT now())");
      const applied = await client.query<{ name: string; sha256: string }>("SELECT name, sha256 FROM _rpg_migrations ORDER BY name");
      const files = (await readdir("database/migrations")).filter((name) => name.endsWith(".sql")).sort();
      if (files.some((name) => !/^\d{4}_[a-z0-9_]+\.sql$/.test(name))) throw new Error("Invalid migration filename.");
      if (applied.rows.some((row) => !files.includes(row.name))) throw new Error("Applied migration missing from checkout.");
      for (const name of files) {
        const sql = await readFile(`database/migrations/${name}`, "utf8");
        const checksum = createHash("sha256").update(sql).digest("hex");
        const previous = applied.rows.find((row) => row.name === name);
        if (previous) {
          if (previous.sha256 !== checksum) throw new Error(`Applied migration was changed: ${name}`);
          continue;
        }
        if (applied.rows.some((row) => row.name > name)) throw new Error("Refusing out-of-order migration.");
        await client.query(sql);
        await client.query("INSERT INTO _rpg_migrations(name, sha256) VALUES ($1, $2)", [name, checksum]);
        console.log(`Applied ${name}`);
      }
      const metadata = await client.query<{ application_id: string }>("SELECT application_id FROM foundation_metadata WHERE singleton = true");
      if (metadata.rows[0]?.application_id !== "serrian-tide-rpg-maker") throw new Error("Foundation identity probe failed.");
      await client.query("COMMIT");
      console.log("Migration ledger and foundation read probe passed.");
    } catch (error) {
      await client.query("ROLLBACK");
      throw error;
    }
  } finally { await client.end(); }
}

main().catch(() => {
  // Do not echo driver messages: they may contain connection strings or credentials.
  console.error("Database operation failed or target was refused. Check the dedicated local configuration and Docker; connection details withheld.");
  process.exitCode = 1;
});
