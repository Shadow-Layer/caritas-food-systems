import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { pool } from "@/lib/db";
import { randomUUID } from "node:crypto";
import { canAcceptChatRequest, canCreateConversation } from "@/lib/policy/chat";

export async function POST(
  _request: Request,
  { params }: { params: { id: string } },
) {
  const session = await getServerSession(authOptions);
  if (!session?.user) return NextResponse.json({ error: "Sign-in required" }, { status: 401 });
  const userId = (session.user as { id: string }).id;
  const result = await pool.query(
    "select cr.*,p.user_id as provider_user_id,l.status as listing_status,l.withdrawn_at,l.expires_at as listing_expires_at,c.in_app_chat from chat_requests cr join providers p on p.id=cr.provider_id join listings l on l.id=cr.listing_id join listing_contacts c on c.listing_id=l.id where cr.id=$1",
    [params.id],
  );
  const row = result.rows[0];
  if (!row) return NextResponse.json({ error: "Not found" }, { status: 404 });
  if (!canAcceptChatRequest(
    { status: row.status, providerId: row.provider_id, expiresAt: row.expires_at },
    row.provider_id,
  ) || row.provider_user_id !== userId || !canCreateConversation({
    status: row.listing_status,
    withdrawnAt: row.withdrawn_at,
    expiresAt: row.listing_expires_at,
    inAppChat: row.in_app_chat,
  })) {
    return NextResponse.json({ error: "Cannot accept" }, { status: 403 });
  }
  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    const updated = await client.query(
      "update chat_requests set status='ACCEPTED' where id=$1 and status='PENDING' and expires_at>now() returning id",
      [params.id],
    );
    if (!updated.rows[0]) {
      await client.query("ROLLBACK");
      return NextResponse.json({ error: "Cannot accept" }, { status: 409 });
    }
    await client.query(
      "insert into conversations(id,request_id,buyer_id,provider_id) values($1,$2,$3,$4)",
      [randomUUID(), params.id, row.buyer_id, row.provider_id],
    );
    await client.query("COMMIT");
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
  return NextResponse.json({ status: "ACCEPTED" });
}
