import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { pool } from "@/lib/db";
import { shouldReReviewMaterialEdit } from "@/lib/policy/discovery";
import { isValidListingEdit } from "@/lib/policy/listingInput";

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  const session = await getServerSession(authOptions);
  const role = (session?.user as { role?: string } | undefined)?.role;
  if (!session?.user || role !== "provider") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  const body = await request.json();
  if (!isValidListingEdit(body)) {
    return NextResponse.json({ error: "Invalid listing fields" }, { status: 400 });
  }
  const userId = (session.user as { id: string }).id;
  const owner = await pool.query(
    "select p.id from providers p where p.user_id=$1",
    [userId],
  );
  const providerId = owner.rows[0]?.id;
  const listing = await pool.query(
    "select id,provider_id,status,kind from listings where id=$1",
    [id],
  );
  if (!listing.rows[0] || listing.rows[0].provider_id !== providerId) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  const kind = listing.rows[0].kind;
  if (
    (kind === "goods" && ("serviceArea" in body || "availability" in body)) ||
    (kind === "service" && ("quantity" in body || "unit" in body))
  ) {
    return NextResponse.json({ error: "Fields do not match listing kind" }, { status: 400 });
  }
  const fields = Object.keys(body).filter((field) =>
    ["title","description","wardId","category","quantity","unit","askingPrice","currency","askingPriceDate","serviceArea","availability","inAppChat"].includes(field),
  );
  const status = shouldReReviewMaterialEdit(fields.map((field) =>
    field === "wardId" ? "wardId" :
    field === "category" ? "category" :
    field === "inAppChat" ? "contactConsent" : field,
  )) ? "PENDING_CORRECTION" : listing.rows[0].status;
  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    await client.query(
      `update listings set
        title=coalesce($2,title),
        description=coalesce($3,description),
        ward_id=coalesce($4,ward_id),
        category=coalesce($5,category),
        quantity=coalesce($6,quantity),
        unit=coalesce($7,unit),
        asking_price=coalesce($8,asking_price),
        currency=coalesce($9,currency),
        asking_price_date=coalesce($10::date,asking_price_date),
        service_area=coalesce($11,service_area),
        availability=coalesce($12,availability),
        status=$13,
        updated_at=now()
      where id=$1`,
      [
        id,
        body.title ?? null,
        body.description ?? null,
        body.wardId ?? null,
        body.category ?? null,
        body.quantity ?? null,
        body.unit ?? null,
        body.askingPrice ?? null,
        body.currency ?? null,
        body.askingPriceDate ?? null,
        body.serviceArea ?? null,
        body.availability ?? null,
        status,
      ],
    );
    if (typeof body.inAppChat === "boolean") {
      await client.query(
        "update listing_contacts set in_app_chat=$2,consent_updated_at=now() where listing_id=$1",
        [id, body.inAppChat],
      );
    }
    await client.query(
      "insert into listing_events(listing_id,actor_id,action,reason) values($1,$2,'material_edit',$3)",
      [id, userId, shouldReReviewMaterialEdit(fields) ? "Returned to review" : null],
    );
    await client.query("COMMIT");
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
  return NextResponse.json({ status });
}
