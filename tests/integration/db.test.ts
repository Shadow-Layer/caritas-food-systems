import test from "node:test";
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import pg from "pg";
import { getPublicListing, searchPublicListings } from "../../lib/domain/listings";
import { importWardRegister } from "../../scripts/import-wards";
import { inspectDatabaseReadiness } from "../../lib/ops/readiness";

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
    for (const table of [
      "wards",
      "ward_register_imports",
      "users",
      "providers",
      "listings",
      "auth_tokens",
      "local_mail",
    ]) {
      assert.ok(tables.includes(table), `missing table ${table}`);
    }
  } finally {
    await pool.end();
  }
});

test("readiness requires all runtime schema tables", async () => {
  const pool = new pg.Pool({ connectionString });
  try {
    const result = await inspectDatabaseReadiness(pool);
    assert.deepEqual(result, { ready: true, missing: [] });
  } finally {
    await pool.end();
  }
});

test("ward import persists stable IDs and synthetic provenance atomically", async () => {
  const setup = new pg.Pool({ connectionString });
  const client = await setup.connect();
  const version = `test-${randomUUID()}`;
  const register = {
    dataClass: "synthetic",
    version,
    source: "Sample local register",
    rights: "Illustrative data for tests only; no real coverage or authority.",
    wards: [
      { id: `synthetic-rushinga-${version}`, district: "Rushinga", label: `Ward 1 ${version}` },
      { id: `synthetic-mbire-${version}`, district: "Mbire", label: `Ward 1 ${version}` },
    ],
  };
  try {
    await client.query("BEGIN");
    const rowCount = await importWardRegister(client, register);
    const imported = await client.query(
      `select i.source,i.rights,i.status,i.row_count,w.id,w.district,w.label,w.source as ward_source
       from ward_register_imports i
       join wards w on w.import_version=i.version
       where i.version=$1
       order by w.district`,
      [version],
    );
    assert.equal(rowCount, 2);
    assert.equal(imported.rows.length, 2);
    assert.equal(imported.rows[0].status, "synthetic");
    assert.equal(imported.rows[0].source, register.source);
    assert.equal(imported.rows[0].rights, register.rights);
    assert.equal(imported.rows[0].row_count, 2);
    assert.deepEqual(
      imported.rows.map((row) => row.id).sort(),
      register.wards.map((ward) => ward.id).sort(),
    );
    assert.ok(imported.rows.every((row) => row.ward_source === register.source));
  } finally {
    await client.query("ROLLBACK");
    client.release();
    await setup.end();
  }
});

test("deactivated provider accounts are excluded from public listing queries", async () => {
  const setup = new pg.Pool({ connectionString });
  const suffix = randomUUID();
  const wardId = `test-ward-${suffix}`;
  const userId = `test-user-${suffix}`;
  const providerId = `test-provider-${suffix}`;
  const listingId = `test-listing-${suffix}`;
  try {
    await setup.query(
      "insert into wards(id,district,label) values($1,'Rushinga',$2)",
      [wardId, `Integration ward ${suffix}`],
    );
    await setup.query(
      "insert into users(id,email,password_hash,name,role) values($1,$2,'test-hash','Test provider','provider')",
      [userId, `${userId}@example.test`],
    );
    await setup.query(
      "insert into providers(id,user_id,name,ward_id,type) values($1,$2,'Test provider',$3,'goods')",
      [providerId, userId, wardId],
    );
    await setup.query(
      `insert into listings(
        id,provider_id,ward_id,kind,category,title,status,confirmed_at,expires_at
      ) values($1,$2,$3,'goods','goats',$4,'PUBLISHED',now(),now()+interval '1 day')`,
      [listingId, providerId, wardId, `Test listing ${suffix}`],
    );
    await setup.query(
      "insert into listing_contacts(listing_id) values($1)",
      [listingId],
    );

    await setup.query("update users set deactivated_at=now() where id=$1", [userId]);

    assert.equal(await getPublicListing(listingId), null);
    const results = await searchPublicListings({ q: `Test listing ${suffix}` });
    assert.equal(results.some((listing) => listing.id === listingId), false);
  } finally {
    await setup.query("delete from listings where id=$1", [listingId]);
    await setup.query("delete from providers where id=$1", [providerId]);
    await setup.query("delete from users where id=$1", [userId]);
    await setup.query("delete from wards where id=$1", [wardId]);
    await setup.end();
  }
});

test("pending and expired listings stay hidden from public search and detail", async () => {
  const setup = new pg.Pool({ connectionString });
  const suffix = randomUUID();
  const wardId = `test-ward-${suffix}`;
  const userId = `test-user-${suffix}`;
  const providerId = `test-provider-${suffix}`;
  const expiredId = `expired-listing-${suffix}`;
  const pendingId = `pending-listing-${suffix}`;
  try {
    await setup.query(
      "insert into wards(id,district,label) values($1,'Mbire',$2)",
      [wardId, `Integration ward ${suffix}`],
    );
    await setup.query(
      "insert into users(id,email,password_hash,name,role) values($1,$2,'test-hash','Test provider','provider')",
      [userId, `${userId}@example.test`],
    );
    await setup.query(
      "insert into providers(id,user_id,name,ward_id,type) values($1,$2,'Test provider',$3,'goods')",
      [providerId, userId, wardId],
    );
    await setup.query(
      `insert into listings(id,provider_id,ward_id,kind,category,title,status,confirmed_at,expires_at)
       values
         ($1,$3,$4,'goods','goats',$5,'PUBLISHED',now(),now()-interval '1 second'),
         ($2,$3,$4,'goods','goats',$6,'SUBMITTED',null,now()+interval '1 day')`,
      [
        expiredId,
        pendingId,
        providerId,
        wardId,
        `Expired listing ${suffix}`,
        `Pending listing ${suffix}`,
      ],
    );
    await setup.query(
      "insert into listing_contacts(listing_id) values($1),($2)",
      [expiredId, pendingId],
    );

    assert.equal(await getPublicListing(expiredId), null);
    assert.equal(await getPublicListing(pendingId), null);
    const results = await searchPublicListings({ q: `listing ${suffix}` });
    assert.equal(results.some((listing) => [expiredId, pendingId].includes(listing.id)), false);
  } finally {
    await setup.query("delete from listings where id in ($1,$2)", [expiredId, pendingId]);
    await setup.query("delete from providers where id=$1", [providerId]);
    await setup.query("delete from users where id=$1", [userId]);
    await setup.query("delete from wards where id=$1", [wardId]);
    await setup.end();
  }
});
