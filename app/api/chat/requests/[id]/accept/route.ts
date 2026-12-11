import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { pool } from "@/lib/db";
import { randomUUID } from "node:crypto";
import { canAcceptChatRequest } from "@/lib/policy/chat";

export async function POST(
  _request: Request,
  { params }: { params: { id: string } },
) {
  const session = await getServerSession(authOptions);
  if (!session?.user) return NextResponse.json({ error: "Sign-in required" }, { status: 401 });
  const userId = (session.user as { id: string }).id;
  const result = await pool.query(
    "select cr.*,p.user_id as provider_user_id from chat_requests cr join providers p on p.id=cr.provider_id where cr.id=$1",
    [params.id],
  );
  const row = result.rows[0];
  if (!row) return NextResponse.json({ error: "Not found" }, { status: 404 });
  if (!canAcceptChatRequest(
    { status: row.status, providerId: row.provider_id, expiresAt: row.expires_at },
    row.provider_id,
  ) || row.provider_user_id !== userId) {
    return NextResponse.json({ error: "Cannot accept" }, { status: 403 });
  }
  await pool.query("update chat_requests set status='ACCEPTED' where id=$1", [params.id]);
  await pool.query(
    "insert into conversations(id,request_id,buyer_id,provider_id) values($1,$2,$3,$4)",
    [randomUUID(), params.id, row.buyer_id, row.provider_id],
  );
  return NextResponse.json({ status: "ACCEPTED" });
}
