import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { pool } from "@/lib/db";
import { randomUUID } from "node:crypto";

export async function POST(request: Request) {
  const session = await getServerSession(authOptions);
  if (!session?.user) return NextResponse.json({ error: "Sign-in required" }, { status: 401 });
  if ((session.user as { role?: string }).role !== "buyer") {
    return NextResponse.json({ error: "Buyer account required" }, { status: 403 });
  }
  const body = await request.json();
  if (!body.listingId) return NextResponse.json({ error: "listingId required" }, { status: 400 });
  const listing = await pool.query(
    "select l.provider_id,c.in_app_chat,l.status,l.withdrawn_at,l.expires_at from listings l join listing_contacts c on c.listing_id=l.id where l.id=$1",
    [body.listingId],
  );
  const row = listing.rows[0];
  if (!row || row.status !== "PUBLISHED" || row.withdrawn_at || new Date(row.expires_at) <= new Date() || !row.in_app_chat) {
    return NextResponse.json({ error: "No eligible chat route" }, { status: 409 });
  }
  const userId = (session.user as { id: string }).id;
  const id = randomUUID();
  try {
    await pool.query(
      "insert into chat_requests(id,listing_id,buyer_id,provider_id,status,expires_at) values($1,$2,$3,$4,'PENDING',now()+interval '24 hours')",
      [id, body.listingId, userId, row.provider_id],
    );
  } catch (error) {
    if ((error as { code?: string }).code === "23505") {
      return NextResponse.json({ error: "Duplicate request" }, { status: 409 });
    }
    throw error;
  }
  return NextResponse.json({ id, status: "PENDING" });
}
