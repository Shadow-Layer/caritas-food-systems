import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs/promises";
import { randomUUID } from "node:crypto";
import pg from "pg";
import { searchPublicListings } from "../../lib/domain/listings";

const connectionString =
  process.env.DATABASE_URL ??
  "postgresql://caritas:caritas@127.0.0.1:5432/caritas";

test("migration preserves ward districts and supports wardless listings", async () => {
  const pool = new pg.Pool({ connectionString });
  const suffix = randomUUID();
  const userId = `map-user-${suffix}`;
  const providerId = `map-provider-${suffix}`;
  const listingId = `map-listing-${suffix}`;
  try {
    const migration = await fs.readFile(
      new URL("../../db/migrations/010-real-listing-map.sql", import.meta.url),
      "utf8",
    );
    await pool.query(migration);

    const providerBefore = await pool.query(
      "select district from providers where id='provider-1'",
    );
    const listingBefore = await pool.query(
      "select district from listings where id='goat-1'",
    );
    assert.ok(
      providerBefore.rows[0]?.district === null ||
      ["Rushinga", "Mbire"].includes(providerBefore.rows[0]?.district),
    );
    assert.equal(listingBefore.rows[0]?.district, "Rushinga");

    await pool.query(
      "insert into users(id,email,password_hash,name,role) values($1,$2,'test-hash','Map Provider','provider')",
      [userId, `${userId}@example.test`],
    );
    await pool.query(
      "insert into providers(id,user_id,name,ward_id,district,type) values($1,$2,'Wardless Map Provider',null,'Mbire','goods')",
      [providerId, userId],
    );
    await pool.query(
      `insert into listings(
        id,provider_id,ward_id,district,kind,category,title,status,confirmed_at,expires_at
      ) values($1,$2,null,'Mbire','goods','goats',$3,'PUBLISHED',now(),now()+interval '1 day')`,
      [listingId, providerId, `Wardless listing ${suffix}`],
    );
    await pool.query(
      `insert into listing_locations(
        listing_id,district,selected_latitude,selected_longitude,
        location_confirmed_at,publish_permission,public_marker_kind
      ) values($1,'Mbire',$2,$3,now(),false,'none')`,
      [listingId, -16.6, 31.3],
    );
    await pool.query("insert into listing_contacts(listing_id) values($1)", [listingId]);

    const wardless = await pool.query(
      "select ward_id,district from listings where id=$1",
      [listingId],
    );
    assert.equal(wardless.rows[0].ward_id, null);
    assert.equal(wardless.rows[0].district, "Mbire");
    const publicResults = await searchPublicListings({ q: `Wardless listing ${suffix}` });
    assert.equal(publicResults.some((listing) => listing.id === listingId), true);
  } finally {
    await pool.query("delete from listing_locations where listing_id=$1", [listingId]);
    await pool.query("delete from listings where id=$1", [listingId]);
    await pool.query("delete from providers where id=$1", [providerId]);
    await pool.query("delete from users where id=$1", [userId]);
    await pool.end();
  }
});
