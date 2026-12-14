import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { pool } from "@/lib/db";
import { randomUUID } from "node:crypto";
import { canSubmitListing, type ApplicationRole } from "@/lib/policy/roles";
import { isValidDateOnly } from "@/lib/policy/listingInput";
import { isValidConsentNumber } from "@/lib/policy/contact";
import { validateProviderLocationPayload } from "@/lib/policy/location";
import { isSyntheticAuthEnabled } from "@/lib/authTokens";

export async function POST(request: Request) {
  const session = await getServerSession(authOptions);
  const role = (session?.user as { role?: ApplicationRole } | undefined)?.role;
  if (!session?.user || !role || !canSubmitListing(role)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  const body = await request.json();
  if (
    !["goods", "service"].includes(body.kind) ||
    typeof body.category !== "string" ||
    !body.category.trim() ||
    typeof body.title !== "string" ||
    !body.title.trim() ||
    typeof body.district !== "string" ||
    !["Rushinga","Mbire"].includes(body.district)
  ) {
    return NextResponse.json({ error: "Invalid listing" }, { status: 400 });
  }
  const askingPrice =
    body.askingPrice === undefined || body.askingPrice === null
      ? null
      : body.askingPrice;
  const askingPriceDate =
    body.askingPriceDate === undefined || body.askingPriceDate === null
      ? null
      : body.askingPriceDate;
  const currency =
    body.currency === undefined || body.currency === null ? null : body.currency;
  const hasPriceFields =
    askingPrice !== null || currency !== null || askingPriceDate !== null;
  if (
    body.title.length > 160 ||
    body.category.trim().length > 100 ||
    (typeof body.description === "string" && body.description.length > 4000) ||
    (body.kind === "goods" &&
      (!Number.isFinite(body.quantity) ||
        body.quantity <= 0 ||
        typeof body.unit !== "string" ||
        !body.unit.trim())) ||
    (body.kind === "service" &&
      (typeof body.serviceArea !== "string" ||
        !body.serviceArea.trim() ||
        typeof body.availability !== "string" ||
        !body.availability.trim())) ||
    (askingPrice !== null &&
      (!Number.isFinite(askingPrice) ||
        askingPrice < 0 ||
        typeof currency !== "string" ||
        !currency.trim() ||
        typeof askingPriceDate !== "string" ||
        !isValidDateOnly(askingPriceDate)))
    ||
    (hasPriceFields &&
      (askingPrice === null || currency === null || askingPriceDate === null))
  ) {
    return NextResponse.json({ error: "Invalid listing fields" }, { status: 400 });
  }
  const phoneConsent = body.phoneConsent === true;
  const smsConsent = body.smsConsent === true;
  const whatsappConsent = body.whatsappConsent === true;
  const phone = typeof body.phone === "string" ? body.phone.trim() : "";
  const sms = typeof body.sms === "string" ? body.sms.trim() : "";
  const whatsapp = typeof body.whatsapp === "string" ? body.whatsapp.trim() : "";
  const wardId = typeof body.wardId === "string" && body.wardId.trim()
    ? body.wardId.trim()
    : null;
  if (wardId) {
    const ward = await pool.query(
      "select id,district from wards where id=$1",
      [wardId],
    );
    if (!ward.rows[0] || ward.rows[0].district !== body.district) {
      return NextResponse.json({ error: "Ward must belong to the selected district." }, { status: 400 });
    }
  }
  const location = body.location && typeof body.location === "object"
    ? body.location as Record<string, unknown>
    : {
        district: body.district,
        wardId,
        latitude: null,
        longitude: null,
        confirmed: false,
        publishPermission: false,
      };
  const locationValidation = validateProviderLocationPayload(location);
  if (!locationValidation.ok) {
    return NextResponse.json({ error: locationValidation.error }, { status: 400 });
  }
  if (location.district !== body.district) {
    return NextResponse.json({ error: "Location district must match listing district." }, { status: 400 });
  }
  if (
    (phoneConsent && !isValidConsentNumber(phone)) ||
    (smsConsent && !isValidConsentNumber(sms)) ||
    (whatsappConsent && !isValidConsentNumber(whatsapp))
  ) {
    return NextResponse.json({ error: "Invalid contact number" }, { status: 400 });
  }
  const userId = (session.user as { id: string }).id;
  const provider = await pool.query("select id from providers where user_id=$1 limit 1", [userId]);
  if (!provider.rows[0]) return NextResponse.json({ error: "Provider profile required" }, { status: 403 });
  const id = randomUUID();
  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    await client.query(
      "update providers set district=$2,ward_id=$3 where id=$1",
      [provider.rows[0].id, body.district, wardId],
    );
    await client.query(
      `insert into listings(
        id,provider_id,ward_id,district,kind,category,title,description,quantity,unit,
        asking_price,currency,asking_price_date,service_area,availability,status
      ) values($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,'SUBMITTED')`,
      [
        id,
        provider.rows[0].id,
        wardId,
        body.district,
        body.kind,
        body.category.trim(),
        body.title.trim(),
        typeof body.description === "string" ? body.description.trim() : "",
        body.kind === "goods" ? body.quantity : null,
        body.kind === "goods" ? body.unit.trim() : null,
        askingPrice,
        currency,
        askingPriceDate,
        body.kind === "service" ? body.serviceArea.trim() : null,
        body.kind === "service" ? body.availability.trim() : null,
      ],
    );
    const confirmed = location.confirmed === true;
    const publishPermission = location.publishPermission === true;
    const latitude = confirmed ? location.latitude as number : null;
    const longitude = confirmed ? location.longitude as number : null;
    const syntheticMode = isSyntheticAuthEnabled(
      process.env.ENABLE_SYNTHETIC_AUTH,
      process.env.DATABASE_URL,
      process.env.NEXTAUTH_URL,
      process.env.APP_ENV,
    );
    const syntheticMarker = syntheticMode && confirmed && publishPermission;
    await client.query(
      `insert into listing_locations(
        listing_id,selected_latitude,selected_longitude,district,ward_id,
        location_confirmed_at,publish_permission,public_marker_kind,
        public_latitude,public_longitude,updated_at
      ) values($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,now())`,
      [
        id,
        latitude,
        longitude,
        body.district,
        wardId,
        confirmed ? new Date() : null,
        publishPermission,
        syntheticMarker ? "synthetic" : "none",
        syntheticMarker ? latitude : null,
        syntheticMarker ? longitude : null,
      ],
    );
    await client.query(
      `insert into listing_contacts(
        listing_id,phone,sms,whatsapp,phone_consent,sms_consent,whatsapp_consent,in_app_chat
      ) values($1,$2,$3,$4,$5,$6,$7,$8)`,
      [
        id,
        phoneConsent ? phone : null,
        smsConsent ? sms : null,
        whatsappConsent ? whatsapp : null,
        phoneConsent,
        smsConsent,
        whatsappConsent,
        body.inAppChat === true,
      ],
    );
    await client.query(
      "insert into listing_events(listing_id,actor_id,action) values($1,$2,'submitted')",
      [id, userId],
    );
    await client.query("COMMIT");
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
  return NextResponse.json({ id, status: "SUBMITTED" }, { status: 201 });
}
