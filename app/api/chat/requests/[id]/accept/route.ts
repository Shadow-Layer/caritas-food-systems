import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { pool } from "@/lib/db";
import { randomUUID } from "node:crypto";
import { canAcceptChatRequest, canCreateConversation } from "@/lib/policy/chat";

export async function POST(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  const session = await getServerSession(authOptions);
  if (!session?.user) return NextResponse.json({ error: "Sign-in required" }, { status: 401 });
  const userId = (session.user as { id: string }).id;
  const conversationId = randomUUID();
  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    const requestListing = await client.query(
      "select listing_id from chat_requests where id=$1",
      [id],
    );
    if (!requestListing.rows[0]) {
      await client.query("ROLLBACK");
      return NextResponse.json({ error: "Not found" }, { status: 404 });
    }
    const listingResult = await client.query(
      `select l.status,l.withdrawn_at,l.expires_at,c.in_app_chat,
              p.deactivated_at as provider_deactivated_at,
              u.id is not null as provider_has_account,
              u.deactivated_at as user_deactivated_at
       from listings l
       join listing_contacts c on c.listing_id=l.id
       join providers p on p.id=l.provider_id
       left join users u on u.id=p.user_id
       where l.id=$1
       for update of l,c`,
      [requestListing.rows[0].listing_id],
    );
    const listing = listingResult.rows[0];
    const result = await client.query(
      `select cr.*,p.user_id as provider_user_id,
              (p.deactivated_at is null and pu.deactivated_at is null) as provider_active,
              bu.deactivated_at as buyer_deactivated_at
       from chat_requests cr
       join providers p on p.id=cr.provider_id
       join users pu on pu.id=p.user_id
       join users bu on bu.id=cr.buyer_id
       where cr.id=$1
       for update of cr`,
      [id],
    );
    const row = result.rows[0];
    if (!row || !listing) {
      await client.query("ROLLBACK");
      return NextResponse.json({ error: "Not found" }, { status: 404 });
    }
    if (
      row.provider_user_id !== userId ||
      !row.provider_active ||
      row.buyer_deactivated_at
    ) {
      await client.query("ROLLBACK");
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }
    if (
      !canAcceptChatRequest(
        { status: row.status, providerId: row.provider_id, expiresAt: row.expires_at },
        row.provider_id,
      ) ||
      !canCreateConversation({
        status: listing.status,
        withdrawnAt: listing.withdrawn_at,
        expiresAt: listing.expires_at,
        inAppChat: listing.in_app_chat,
      }) ||
      listing.provider_deactivated_at ||
      !listing.provider_has_account ||
      listing.user_deactivated_at
    ) {
      await client.query("ROLLBACK");
      return NextResponse.json({ error: "Cannot accept" }, { status: 409 });
    }
    const updated = await client.query(
      "update chat_requests set status='ACCEPTED' where id=$1 and status='PENDING' and expires_at>now() returning id",
      [id],
    );
    if (!updated.rows[0]) {
      await client.query("ROLLBACK");
      return NextResponse.json({ error: "Cannot accept" }, { status: 409 });
    }
    await client.query(
      "insert into conversations(id,request_id,buyer_id,provider_id) values($1,$2,$3,$4)",
      [conversationId, id, row.buyer_id, row.provider_id],
    );
    await client.query("COMMIT");
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
  return NextResponse.json({ status: "ACCEPTED", conversationId });
}
