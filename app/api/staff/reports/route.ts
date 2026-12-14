import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { pool } from "@/lib/db";
import { canTriageReport } from "@/lib/policy/trust";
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

export async function GET() {
  const session = await getServerSession(authOptions);
  const role = (session?.user as { role?: string } | undefined)?.role;
  if (!session?.user || !role || !canTriageReport(role)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  if (!mfaSatisfied(session)) return NextResponse.json({ error: "MFA verification is required." }, { status: 403 });
  const result = await pool.query(
    "select id,provider_id,listing_id,body,status,created_at from private_reports where status!='CLOSED' order by created_at",
  );
  return NextResponse.json({ reports: result.rows });
}

export async function POST(request: Request) {
  const session = await getServerSession(authOptions);
  const role = (session?.user as { role?: string } | undefined)?.role;
  if (!session?.user || !role || !canTriageReport(role)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  if (!mfaSatisfied(session)) return NextResponse.json({ error: "MFA verification is required." }, { status: 403 });
  const body = await request.json().catch(() => null);
  if (!body || typeof body !== "object") {
    return NextResponse.json({ error: "Invalid triage" }, { status: 400 });
  }
  const reason = typeof body?.reason === "string" ? body.reason.trim() : "";
  if (!body.reportId || !["TRIAGED","ESCALATED","CLOSED"].includes(body.status)) {
    return NextResponse.json({ error: "Invalid triage" }, { status: 400 });
  }
  if (reason.length < 3 || reason.length > 500) {
    return NextResponse.json({ error: "A decision reason is required" }, { status: 400 });
  }
  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    const updated = await client.query(
      "update private_reports set status=$2 where id=$1 and status!='CLOSED' returning id",
      [body.reportId, body.status],
    );
    if (!updated.rows[0]) {
      await client.query("ROLLBACK");
      return NextResponse.json({ error: "Open report not found" }, { status: 409 });
    }
    await client.query(
      "insert into report_events(report_id,actor_id,action,reason) values($1,$2,$3,$4)",
      [body.reportId, (session.user as { id: string }).id, body.status, reason],
    );
    await client.query("COMMIT");
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
  return NextResponse.json({ status: body.status });
}
