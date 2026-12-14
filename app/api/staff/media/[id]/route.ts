import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { pool } from "@/lib/db";
import { canModerateListing, type ApplicationRole } from "@/lib/policy/roles";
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
  if (!["approve", "withdraw"].includes(action)) {
    return NextResponse.json({ error: "Invalid action" }, { status: 400 });
  }
  const actorId = (session!.user as { id: string }).id;
  const result = await pool.query(
    action === "approve"
      ? `update listing_media set status='APPROVED',approved_at=now(),withdrawn_at=null
         where id=$1 and status='QUARANTINED' returning id`
      : `update listing_media set status='WITHDRAWN',withdrawn_at=now()
         where id=$1 and status in ('QUARANTINED','APPROVED') returning id`,
    [id],
  );
  if (!result.rows[0]) {
    return NextResponse.json({ error: "Media is not eligible for this action" }, { status: 409 });
  }
  await pool.query(
    "insert into listing_events(listing_id,actor_id,action,reason) select listing_id,$2,$3,$4 from listing_media where id=$1",
    [id, actorId, action === "approve" ? "approve_media" : "withdraw_media", "Staff media review"],
  );
  return NextResponse.json({ id, status: action === "approve" ? "APPROVED" : "WITHDRAWN" });
}
