import fs from "node:fs";
import pg from "pg";
const url = process.env.DATABASE_URL;
if (!url) { console.error("DATABASE_URL missing"); process.exit(1); }
const sql = fs.readFileSync("db/migrations/0003_roles_and_rls.sql", "utf8");
const client = new pg.Client({ connectionString: url, ssl: { rejectUnauthorized: false } });
await client.connect();
try {
  await client.query("BEGIN");
  await client.query(sql);
  await client.query("COMMIT");
  const cols = await client.query(`select column_name from information_schema.columns where table_name='user' and column_name in ('role','is_active')`);
  console.log("OK columns:", cols.rows.map(r => r.column_name).join(","));
} catch (e) {
  await client.query("ROLLBACK");
  console.error("FAILED:", e.message);
  process.exit(1);
} finally {
  await client.end();
}
