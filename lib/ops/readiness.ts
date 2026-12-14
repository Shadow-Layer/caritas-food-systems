import type { Pool } from "pg";

const requiredTables = [
  "users",
  "providers",
  "wards",
  "listings",
  "listing_contacts",
  "auth_tokens",
  "listing_locations",
  "auth_attempt_windows",
  "listing_media",
];

export async function inspectDatabaseReadiness(database: Pick<Pool, "query">) {
  const result = await database.query(
    `select name, to_regclass('public.' || name)::text as relation
     from unnest($1::text[]) as required(name)`,
    [requiredTables],
  );
  const missing = result.rows
    .filter((row) => row.relation === null)
    .map((row) => row.name as string);
  return {
    ready: missing.length === 0,
    missing,
  };
}
