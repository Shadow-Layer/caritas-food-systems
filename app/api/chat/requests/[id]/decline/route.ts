import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { pool } from "@/lib/db";

export async function POST(
  _request: Request,
  { params }: { params: { id: string } },
) {
  const session = await getServerSession(authOptions);
  if (!session?.user) return NextResponse.json({ error: "Sign-in required" }, { status: 401 });
  const userId = (session.user as { id: string }).id;
  const result = await pool.query(
    "select cr.id,cr.status,cr.expires_at,p.user_id from chat_requests cr join providers p on p.id=cr.provider_id where cr.id=$1",
    [params.id],
  );
  const row = result.rows[0];
  if (!row) return NextResponse.json({ error: "Not found" }, { status: 404 });
  if (row.user_id !== userId) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  if (row.status !== "PENDING") return NextResponse.json({ error: "Cannot decline" }, { status: 409 });
  if (new Date(row.expires_at).getTime() <= Date.now()) {
    await pool.query(
      "update chat_requests set status='EXPIRED' where id=$1 and status='PENDING'",
      [params.id],
    );
    return NextResponse.json({ status: "EXPIRED" }, { status: 409 });
  }
  const updated = await pool.query(
    "update chat_requests set status='DECLINED' where id=$1 and status='PENDING' and expires_at>now() returning id",
    [params.id],
  );
  if (!updated.rows[0]) return NextResponse.json({ error: "Cannot decline" }, { status: 409 });
  return NextResponse.json({ status: "DECLINED" });
}
