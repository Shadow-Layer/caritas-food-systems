import test from "node:test";
import assert from "node:assert/strict";
import pg from "pg";

const connectionString =
  process.env.DATABASE_URL ??
  "postgresql://caritas:caritas@127.0.0.1:5432/caritas";

test("fresh database has the relational foundation", async () => {
  const pool = new pg.Pool({ connectionString });
  try {
    const result = await pool.query(
      "select table_name from information_schema.tables where table_schema = 'public'",
    );
    const tables = result.rows.map((row) => row.table_name);
    for (const table of ["wards", "users", "providers", "listings"]) {
      assert.ok(tables.includes(table), `missing table ${table}`);
    }
  } finally {
    await pool.end();
  }
});
