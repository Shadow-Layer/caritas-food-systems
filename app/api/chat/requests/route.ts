import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { pool } from "@/lib/db";
import { randomUUID } from "node:crypto";

export async function POST(request: Request) {
  const session = await getServerSession(authOptions);
  if (!session?.user) return NextResponse.json({ error: "Sign-in required" }, { status: 401 });
  const role = (session.user as { role?: string }).role;
  if (role !== "buyer") {
    return NextResponse.json({ error: "Buyer account required" }, { status: 403 });
  }
  const body = await request.json().catch(() => null);
  if (
    !body ||
    typeof body !== "object" ||
    Array.isArray(body) ||
    typeof body.listingId !== "string" ||
    !body.listingId.trim() ||
    body.listingId.length > 200
  ) {
    return NextResponse.json({ error: "A valid listingId is required" }, { status: 400 });
  }
  const userId = (session.user as { id: string }).id;
  const id = randomUUID();
  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    const listing = await client.query(
      `select l.provider_id,l.status,l.withdrawn_at,l.expires_at,c.in_app_chat,
              l.expires_at > now() as unexpired,
              p.deactivated_at as provider_deactivated_at,
              u.id is not null as provider_has_account,
              u.deactivated_at as user_deactivated_at
       from listings l
       join listing_contacts c on c.listing_id=l.id
       join providers p on p.id=l.provider_id
       left join users u on u.id=p.user_id
       where l.id=$1
       for update of l,c`,
      [body.listingId.trim()],
    );
    const row = listing.rows[0];
    if (
      !row ||
      row.status !== "PUBLISHED" ||
      row.withdrawn_at ||
      !row.unexpired ||
      !row.in_app_chat ||
      !row.provider_has_account ||
      row.provider_deactivated_at ||
      row.user_deactivated_at
    ) {
      await client.query("ROLLBACK");
      return NextResponse.json({ error: "No eligible chat route" }, { status: 409 });
    }
    await client.query(
      "update chat_requests set status='EXPIRED' where listing_id=$1 and buyer_id=$2 and status='PENDING' and expires_at<=now()",
      [body.listingId.trim(), userId],
    );
    await client.query(
      "insert into chat_requests(id,listing_id,buyer_id,provider_id,status,expires_at) values($1,$2,$3,$4,'PENDING',now()+interval '24 hours')",
      [id, body.listingId.trim(), userId, row.provider_id],
    );
    await client.query("COMMIT");
  } catch (error) {
    await client.query("ROLLBACK");
    if ((error as { code?: string }).code === "23505") {
      return NextResponse.json({ error: "Duplicate request" }, { status: 409 });
    }
    throw error;
  } finally {
    client.release();
  }
  return NextResponse.json({ id, status: "PENDING" });
}
