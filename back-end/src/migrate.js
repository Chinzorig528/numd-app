import fs from "fs";
import path from "path";
import { pool } from "./db.js";

// Runs every *.sql file in db/init once, in filename order, each inside its own
// transaction. Applied files are recorded in the _migrations table so restarts
// and re-deploys never re-run (and never duplicate seed rows).
export async function runMigrations() {
  const dir = path.resolve(process.cwd(), "db", "init");
  if (!fs.existsSync(dir)) {
    console.warn(`No migrations dir at ${dir}, skipping.`);
    return;
  }

  await pool.query(
    `CREATE TABLE IF NOT EXISTS _migrations (
       name       TEXT PRIMARY KEY,
       applied_at TIMESTAMPTZ NOT NULL DEFAULT now()
     )`
  );

  const files = fs
    .readdirSync(dir)
    .filter((f) => f.endsWith(".sql"))
    .sort();

  for (const file of files) {
    const seen = await pool.query("SELECT 1 FROM _migrations WHERE name = $1", [
      file,
    ]);
    if (seen.rows.length) continue;

    const sql = fs.readFileSync(path.join(dir, file), "utf8");
    const client = await pool.connect();
    try {
      await client.query("BEGIN");
      await client.query(sql);
      await client.query("INSERT INTO _migrations (name) VALUES ($1)", [file]);
      await client.query("COMMIT");
      console.log(`Migration applied: ${file}`);
    } catch (e) {
      await client.query("ROLLBACK");
      throw new Error(`Migration ${file} failed: ${e.message}`);
    } finally {
      client.release();
    }
  }
}
