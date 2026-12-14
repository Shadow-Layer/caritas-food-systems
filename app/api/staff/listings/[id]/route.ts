import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { pool } from "@/lib/db";
import { canModerateListing, type ApplicationRole } from "@/lib/policy/roles";
import { getListingFreshnessInterval } from "@/lib/config/listing-freshness";
import { isStaffMfaSatisfied } from "@/lib/account-security";
import { isSyntheticAuthEnabled } from "@/lib/authTokens";

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  const session = await getServerSession(authOptions);
  const role = (session?.user as { role?: ApplicationRole } | undefined)?.role;
  if (!role || !canModerateListing(role)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  const syntheticMode = isSyntheticAuthEnabled(
    process.env.ENABLE_SYNTHETIC_AUTH,
    process.env.DATABASE_URL,
    process.env.NEXTAUTH_URL,
    process.env.APP_ENV,
  );
  const mfaVerified = (session?.user as { mfaVerified?: boolean } | undefined)?.mfaVerified;
  if (!isStaffMfaSatisfied(role, mfaVerified, syntheticMode)) {
    return NextResponse.json({ error: "MFA verification is required." }, { status: 403 });
  }
  const body = await request.json().catch(() => null);
  if (!body || typeof body !== "object") {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }
  const action = body.action;
  const reason = typeof body.reason === "string" ? body.reason.trim() : "";
  const actorId = (session!.user as { id: string }).id;
  if (!["approve","reject","withdraw","reconfirm"].includes(action)) {
    return NextResponse.json({ error: "Invalid action" }, { status: 400 });
  }
  if (reason.length < 3 || reason.length > 500) {
    return NextResponse.json({ error: "A decision reason is required" }, { status: 400 });
  }
  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    const listing = await client.query(
      "select kind,status from listings where id=$1 for update",
      [id],
    );
    if (!listing.rows[0]) {
      await client.query("ROLLBACK");
      return NextResponse.json({ error: "Listing not found" }, { status: 404 });
    }
    const currentStatus = listing.rows[0].status as string;
    const kind = listing.rows[0].kind as string;
    const eligible =
      (["approve", "reject"].includes(action) &&
        ["SUBMITTED", "PENDING_CORRECTION"].includes(currentStatus)) ||
      (action === "reconfirm" && currentStatus === "PUBLISHED") ||
      (action === "withdraw" &&
        ["SUBMITTED", "PENDING_CORRECTION", "PUBLISHED"].includes(currentStatus));
    if (!eligible) {
      await client.query("ROLLBACK");
      return NextResponse.json({ error: "Listing is not eligible for this decision" }, { status: 409 });
    }
    let status: string;
    let expiresAt: string | null = null;
    if (action === "approve") {
      status = "PUBLISHED";
      expiresAt = getListingFreshnessInterval(kind === "service" ? "service" : "goods");
    } else if (action === "reject") {
      status = "PENDING_CORRECTION";
    } else if (action === "withdraw") {
      status = "REMOVED";
    } else {
      status = "PUBLISHED";
      expiresAt = getListingFreshnessInterval(kind === "service" ? "service" : "goods");
    }
    if (expiresAt) {
      await client.query(
        "update listings set status=$2,confirmed_at=now(),expires_at=now()+$3::interval,withdrawn_at=null,updated_at=now() where id=$1",
        [id, status, expiresAt],
      );
    } else {
      await client.query(
        "update listings set status=$2,withdrawn_at=case when $2='REMOVED' then now() else withdrawn_at end,updated_at=now() where id=$1",
        [id, status],
      );
    }
    await client.query(
      "insert into listing_events(listing_id,actor_id,action,reason) values($1,$2,$3,$4)",
      [id, actorId, action, reason],
    );
    await client.query("COMMIT");
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
  return NextResponse.json({ status: action === "reject" ? "PENDING_CORRECTION" : action === "withdraw" ? "REMOVED" : "PUBLISHED" });
}
