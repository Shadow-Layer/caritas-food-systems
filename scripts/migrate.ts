import fs from "node:fs/promises";
import pg from "pg";

const connectionString =
  process.env.DATABASE_URL ??
  "postgresql://caritas:caritas@127.0.0.1:5432/caritas";

async function main() {
  const pool = new pg.Pool({ connectionString });
  const sql = await fs.readFile(
    new URL("../db/migrations/001-foundation.sql", import.meta.url),
    "utf8",
  );

  await pool.query(sql);
  await pool.end();
  console.log("Migrations applied.");
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
