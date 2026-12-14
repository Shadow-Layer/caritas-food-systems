import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { pool } from "@/lib/db";
import { canManageAssistedEnquiry } from "@/lib/policy/trust";
import { isStaffMfaSatisfied } from "@/lib/account-security";
import { isSyntheticAuthEnabled } from "@/lib/authTokens";

function mfaSatisfied(session: unknown) {
  const syntheticMode = isSyntheticAuthEnabled(
    process.env.ENABLE_SYNTHETIC_AUTH,
    process.env.DATABASE_URL,
    process.env.NEXTAUTH_URL,
    process.env.APP_ENV,
  );
  const user = (session as { user?: { role?: string; mfaVerified?: boolean } } | null)?.user;
  return isStaffMfaSatisfied(user?.role, user?.mfaVerified, syntheticMode);
}

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  const session = await getServerSession(authOptions);
  const role = (session?.user as { role?: string } | undefined)?.role;
  if (!session?.user || !role || !canManageAssistedEnquiry(role)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  if (!mfaSatisfied(session)) return NextResponse.json({ error: "MFA verification is required." }, { status: 403 });
  const userId = (session.user as { id: string }).id;
  const result = await pool.query(
    `select id,listing_id,subject,authority_basis,status,outcome,created_at,closed_at
     from assisted_enquiries where id=$1 and (support_user_id=$2 or $3='administrator')`,
    [id, userId, role],
  );
  if (!result.rows[0]) {
    return NextResponse.json({ error: "Assisted enquiry not found" }, { status: 404 });
  }
  const events = await pool.query(
    `select action,reason,created_at from assisted_enquiry_events
     where enquiry_id=$1 order by created_at`,
    [id],
  );
  return NextResponse.json({ enquiry: result.rows[0], events: events.rows });
}

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  const session = await getServerSession(authOptions);
  const role = (session?.user as { role?: string } | undefined)?.role;
  if (!session?.user || !role || !canManageAssistedEnquiry(role)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  if (!mfaSatisfied(session)) return NextResponse.json({ error: "MFA verification is required." }, { status: 403 });
  const body = await request.json().catch(() => null);
  if (!body || typeof body !== "object") {
    return NextResponse.json({ error: "Invalid action" }, { status: 400 });
  }
  if (body.action !== "withdraw" && body.action !== "close") {
    return NextResponse.json({ error: "Invalid action" }, { status: 400 });
  }
  const reason = typeof body.reason === "string" ? body.reason.trim() : "";
  const outcome = typeof body.outcome === "string" ? body.outcome.trim() : "";
  if (
    reason.length < 3 ||
    reason.length > 500 ||
    body.action === "close" &&
    (!outcome || outcome.length > 500)
  ) {
    return NextResponse.json({ error: "A reason and brief closure outcome are required" }, { status: 400 });
  }
  const userId = (session.user as { id: string }).id;
  const status = body.action === "withdraw" ? "WITHDRAWN" : "CLOSED";
  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    const result = await client.query(
      `update assisted_enquiries
       set status=$2,outcome=$3,closed_at=now()
       where id=$1 and status='OPEN'
         and (support_user_id=$4 or $5='administrator')
       returning id`,
      [id, status, body.action === "close" ? outcome : null, userId, role],
    );
    if (!result.rows[0]) {
      await client.query("ROLLBACK");
      return NextResponse.json({ error: "Open assisted enquiry not found" }, { status: 409 });
    }
    await client.query(
      "insert into assisted_enquiry_events(enquiry_id,actor_id,action,reason) values($1,$2,$3,$4)",
      [id, userId, body.action, reason],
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
