import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { pool } from "@/lib/db";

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
    "select l.id,l.provider_id,p.user_id from listings l join providers p on p.id=l.provider_id where l.id=$1",
    [id],
  );
  if (!listing.rows[0] || listing.rows[0].user_id !== userId) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    await client.query(
      "update listings set status='REMOVED',withdrawn_at=now(),updated_at=now() where id=$1",
      [id],
    );
    await client.query(
      `update listing_contacts set
        phone=null,sms=null,whatsapp=null,
        phone_consent=false,sms_consent=false,whatsapp_consent=false,
        in_app_chat=false,consent_updated_at=now()
       where listing_id=$1`,
      [id],
    );
    await client.query(
      "insert into listing_events(listing_id,actor_id,action,reason) values($1,$2,'withdrawn','Provider withdrawal')",
      [id, userId],
    );
    await client.query("COMMIT");
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
  return NextResponse.json({ status: "REMOVED" });
}
