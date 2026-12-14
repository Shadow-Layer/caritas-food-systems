import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { pool } from "@/lib/db";
import { validateProviderLocationPayload } from "@/lib/policy/location";
import { canEditListingLocation } from "@/lib/policy/location";
import { isSyntheticAuthEnabled } from "@/lib/authTokens";

export const runtime = "nodejs";

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  const session = await getServerSession(authOptions);
  const role = (session?.user as { role?: string } | undefined)?.role;
  if (!session?.user || role !== "provider") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  let body: Record<string, unknown>;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON request." }, { status: 400 });
  }
  const validation = validateProviderLocationPayload(body);
  if (!validation.ok) {
    return NextResponse.json({ error: validation.error }, { status: 400 });
  }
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
  const userId = (session.user as { id: string }).id;
  const owner = await pool.query(
    `select l.id,l.status,l.withdrawn_at from listings l
     join providers p on p.id=l.provider_id
     where l.id=$1 and p.user_id=$2`,
    [id, userId],
  );
  if (!owner.rows[0]) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  if (!canEditListingLocation(owner.rows[0].status, owner.rows[0].withdrawn_at)) {
    return NextResponse.json({ error: "Withdrawn listings cannot be reopened by location edits." }, { status: 409 });
  }

  const confirmed = body.confirmed === true;
  const publishPermission = body.publishPermission === true;
  const latitude = confirmed ? body.latitude as number : null;
  const longitude = confirmed ? body.longitude as number : null;
  const syntheticMode = isSyntheticAuthEnabled(
    process.env.ENABLE_SYNTHETIC_AUTH,
    process.env.DATABASE_URL,
    process.env.NEXTAUTH_URL,
    process.env.APP_ENV,
  );
  const syntheticMarker =
    syntheticMode && confirmed && publishPermission;
  const publicLatitude = syntheticMarker ? latitude : null;
  const publicLongitude = syntheticMarker ? longitude : null;
  const publicMarkerKind = syntheticMarker ? "synthetic" : "none";

  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    await client.query(
      `update listings
       set district=$2,ward_id=$3,status='PENDING_CORRECTION',
           updated_at=now()
       where id=$1`,
      [id, body.district, wardId],
    );
    await client.query(
      `insert into listing_locations(
        listing_id,selected_latitude,selected_longitude,district,ward_id,
        location_confirmed_at,publish_permission,public_marker_kind,
        public_latitude,public_longitude,updated_at
      ) values($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,now())
      on conflict(listing_id) do update set
        selected_latitude=excluded.selected_latitude,
        selected_longitude=excluded.selected_longitude,
        district=excluded.district,
        ward_id=excluded.ward_id,
        location_confirmed_at=excluded.location_confirmed_at,
        publish_permission=excluded.publish_permission,
        public_marker_kind=excluded.public_marker_kind,
        public_latitude=excluded.public_latitude,
        public_longitude=excluded.public_longitude,
        updated_at=now()`,
      [
        id,
        latitude,
        longitude,
        body.district,
        wardId,
        confirmed ? new Date() : null,
        publishPermission,
        publicMarkerKind,
        publicLatitude,
        publicLongitude,
      ],
    );
    await client.query(
      `insert into listing_events(listing_id,actor_id,action,reason)
       values($1,$2,'material_edit',$3)`,
      [id, userId, "Listing location or location publication changed"],
    );
    await client.query("COMMIT");
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
  return NextResponse.json({ status: "PENDING_CORRECTION" });
}
