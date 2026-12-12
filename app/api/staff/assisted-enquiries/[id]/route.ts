import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { pool } from "@/lib/db";

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  const session = await getServerSession(authOptions);
  const role = (session?.user as { role?: string } | undefined)?.role;
  if (!session?.user || !["support", "administrator"].includes(role ?? "")) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  const body = await request.json();
  if (body.action !== "withdraw" && body.action !== "close") {
    return NextResponse.json({ error: "Invalid action" }, { status: 400 });
  }
  const outcome = body.action === "close" ? body.outcome : null;
  if (
    body.action === "close" &&
    (typeof outcome !== "string" || !outcome.trim() || outcome.length > 500)
  ) {
    return NextResponse.json({ error: "A brief outcome is required to close" }, { status: 400 });
  }
  const userId = (session.user as { id: string }).id;
  const status = body.action === "withdraw" ? "WITHDRAWN" : "CLOSED";
  const result = await pool.query(
    `update assisted_enquiries
     set status=$2,outcome=$3,closed_at=now()
     where id=$1 and status='OPEN'
       and (support_user_id=$4 or $5='administrator')
     returning id`,
    [id, status, outcome?.trim() ?? null, userId, role],
  );
  if (!result.rows[0]) {
    return NextResponse.json({ error: "Open assisted enquiry not found" }, { status: 409 });
  }
  return NextResponse.json({ status });
}
