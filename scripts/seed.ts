import bcrypt from "bcryptjs";
import pg from "pg";
import { isSyntheticSeedGuarded } from "../lib/policy/syntheticSeed";
import { getListingFreshnessInterval } from "../lib/config/listing-freshness";

async function main() {
  const databaseUrl =
    process.env.DATABASE_URL ??
    "postgresql://caritas:caritas@127.0.0.1:5432/caritas";
  if (!isSyntheticSeedGuarded(process.env.ALLOW_SYNTHETIC_SEED, databaseUrl)) {
    throw new Error("Refusing seed: explicit local synthetic-seed guard is required.");
  }
  const pool = new pg.Pool({
    connectionString: databaseUrl,
  });
  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    await client.query("TRUNCATE messages, conversations, chat_requests, assisted_enquiries, forum_posts, private_reports, reviews, listing_events, listing_contacts, listings, providers, users, wards, ward_register_imports, auth_tokens, local_mail, auth_attempt_windows RESTART IDENTITY CASCADE");

    await client.query(
      `INSERT INTO ward_register_imports(version,source,rights,status,row_count)
       VALUES ($1,$2,$3,'synthetic',2)`,
      [
        "synthetic-fixtures-v1",
        "synthetic seed fixture",
        "Fictional illustrative fixtures only; no authority or real ward coverage claimed.",
      ],
    );
    await client.query(
      `INSERT INTO wards (id,district,label,source,import_version)
       VALUES ($1,'Rushinga',$2,$3,$5),($4,'Mbire',$2,$3,$5)`,
      [
        "synthetic-rushinga-1",
        "Ward 1 (fictional)",
        "synthetic seed fixture",
        "synthetic-mbire-1",
        "synthetic-fixtures-v1",
      ],
    );

    const passwordHash = await bcrypt.hash("fixture-only-password", 12);
    await client.query(
      "INSERT INTO users (id,email,password_hash,name,role) VALUES ('buyer-1','buyer@example.test',$1,'Fictional Buyer','buyer'),('provider-1','provider@example.test',$1,'Fictional Provider','provider'),('provider-user-2','provider-two@example.test',$1,'Fictional Second Provider','provider'),('staff-1','staff@example.test',$1,'Fictional Moderator','review_moderator'),('support-1','support@example.test',$1,'Fictional Support Worker','support'),('administrator-1','administrator@example.test',$1,'Fictional Administrator','administrator')",
      [passwordHash],
    );
    await client.query(
      "INSERT INTO providers (id,user_id,name,ward_id,type) VALUES ('provider-1','provider-1','Fictional Rushinga Goat Seller','synthetic-rushinga-1','goods'),('provider-2','provider-user-2','Fictional Mbire Livestock Service','synthetic-mbire-1','services')",
    );
    const goodsInterval = getListingFreshnessInterval("goods");
    const serviceInterval = getListingFreshnessInterval("service");
    await client.query(
      "INSERT INTO listings (id,provider_id,ward_id,kind,category,title,description,quantity,unit,asking_price,currency,asking_price_date,status,confirmed_at,expires_at) VALUES ('goat-1','provider-1','synthetic-rushinga-1','goods','goats','Fictional goat offer','Illustrative synthetic goats for local testing.',8,'goats',240,'USD','2026-12-12','PUBLISHED',now(),now() + $1::interval),('service-1','provider-2','synthetic-mbire-1','service','livestock_services','Fictional livestock service','Illustrative veterinary/advice service; no real provider.',NULL,NULL,NULL,NULL,NULL,'PUBLISHED',now(),now() + $2::interval)",
      [goodsInterval, serviceInterval],
    );
    await client.query(
      "INSERT INTO listing_contacts (listing_id,phone,sms,whatsapp,phone_consent,sms_consent,whatsapp_consent,in_app_chat) VALUES ('goat-1',NULL,NULL,NULL,false,false,false,true),('service-1',NULL,NULL,NULL,false,false,false,true)",
    );
    await client.query("COMMIT");
    console.log("Synthetic fixture seed applied.");
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
    await pool.end();
  }
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
