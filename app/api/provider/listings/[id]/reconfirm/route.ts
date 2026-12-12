import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { pool } from "@/lib/db";
import { getListingFreshnessInterval } from "@/lib/config/listing-freshness";

export async function POST(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  const session = await getServerSession(authOptions);
  const role = (session?.user as { role?: string } | undefined)?.role;
  if (!session?.user || role !== "provider") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  const userId = (session.user as { id: string }).id;
  const listing = await pool.query(
    `select l.id,l.kind,l.provider_id,p.user_id,l.status,l.withdrawn_at
     from listings l join providers p on p.id=l.provider_id where l.id=$1`,
    [id],
  );
  if (!listing.rows[0] || listing.rows[0].user_id !== userId) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  if (listing.rows[0].status === "REMOVED" || listing.rows[0].withdrawn_at) {
    return NextResponse.json({ error: "Withdrawn listings cannot be reconfirmed" }, { status: 409 });
  }
  if (listing.rows[0].status !== "PUBLISHED") {
    return NextResponse.json({ error: "Only published listings can be reconfirmed" }, { status: 409 });
  }
  const interval = getListingFreshnessInterval(listing.rows[0].kind);
  await pool.query(
    `update listings set status='PUBLISHED',withdrawn_at=null,confirmed_at=now(),
      expires_at=now()+$2::interval,updated_at=now() where id=$1`,
    [id, interval],
  );
  await pool.query(
    "insert into listing_events(listing_id,actor_id,action) values($1,$2,'reconfirmed')",
    [id, userId],
  );
  return NextResponse.json({ status: "PUBLISHED" });
}
