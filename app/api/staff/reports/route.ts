import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { pool } from "@/lib/db";
import { canTriageReport } from "@/lib/policy/trust";

export async function GET() {
  const session = await getServerSession(authOptions);
  const role = (session?.user as { role?: string } | undefined)?.role;
  if (!session?.user || !role || !canTriageReport(role)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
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
  const body = await request.json();
  if (!body.reportId || !["TRIAGED","ESCALATED","CLOSED"].includes(body.status)) {
    return NextResponse.json({ error: "Invalid triage" }, { status: 400 });
  }
  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    await client.query(
      "update private_reports set status=$2 where id=$1",
      [body.reportId, body.status],
    );
    await client.query(
      "insert into report_events(report_id,actor_id,action,reason) values($1,$2,$3,$4)",
      [body.reportId, (session.user as { id: string }).id, body.status, body.reason ?? null],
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
