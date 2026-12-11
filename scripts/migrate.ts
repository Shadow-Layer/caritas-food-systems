import fs from "node:fs/promises";
import pg from "pg";

const connectionString =
  process.env.DATABASE_URL ??
  "postgresql://caritas:caritas@127.0.0.1:5432/caritas";

async function main() {
  const pool = new pg.Pool({ connectionString });
  const migrationDirectory = new URL("../db/migrations/", import.meta.url);
  const entries = await fs.readdir(migrationDirectory, { withFileTypes: true });
  const files = entries
    .filter((entry) => entry.isFile() && entry.name.endsWith(".sql"))
    .map((entry) => entry.name)
    .sort();
  for (const file of files) {
    const sql = await fs.readFile(new URL(`../db/migrations/${file}`, import.meta.url), "utf8");
    await pool.query(sql);
  }
  await pool.end();
  console.log("Migrations applied.");
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
