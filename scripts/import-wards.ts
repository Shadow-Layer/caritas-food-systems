import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import type { PoolClient } from "pg";
import pg from "pg";
import { validateWardRegister } from "../lib/domain/wards";

const connectionString =
  process.env.DATABASE_URL ??
  "postgresql://caritas:caritas@127.0.0.1:5432/caritas";

export async function importWardRegister(client: Pick<PoolClient, "query">, input: unknown) {
  const register = validateWardRegister(input);
  const syntheticProvenance = /synthetic|fictional|fixture/i.test(
    `${register.source} ${register.rights}`,
  );
  await client.query(
    `insert into ward_register_imports(version,source,rights,status,row_count)
     values($1,$2,$3,$4,$5)`,
    [
      register.version,
      register.source,
      register.rights,
      syntheticProvenance ? "synthetic" : "imported",
      register.wards.length,
    ],
  );
  for (const ward of register.wards) {
    await client.query(
      `insert into wards(id,district,label,source,import_version)
       values($1,$2,$3,$4,$5)`,
      [ward.id, ward.district, ward.label, register.source, register.version],
    );
  }
  return register.wards.length;
}

async function main() {
  const file = process.argv[2];
  if (!file) throw new Error("Usage: tsx scripts/import-wards.ts <json-file>");
  const register = JSON.parse(await fs.readFile(file, "utf8")) as unknown;
  const pool = new pg.Pool({ connectionString });
  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    const rowCount = await importWardRegister(client, register);
    await client.query("COMMIT");
    console.log(`Imported ${rowCount} wards.`);
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
    await pool.end();
  }
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main().catch((error) => {
    console.error(error);
    process.exit(1);
  });
}
