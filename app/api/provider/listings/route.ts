import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { pool } from "@/lib/db";
import { randomUUID } from "node:crypto";
import { canSubmitListing, type ApplicationRole } from "@/lib/policy/roles";

export async function POST(request: Request) {
  const session = await getServerSession(authOptions);
  const role = (session?.user as { role?: ApplicationRole } | undefined)?.role;
  if (!session?.user || !role || !canSubmitListing(role)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  const body = await request.json();
  if (!body.kind || !body.category || !body.title || !body.wardId) {
    return NextResponse.json({ error: "Invalid listing" }, { status: 400 });
  }
  const userId = (session.user as { id: string }).id;
  const provider = await pool.query("select id from providers where user_id=$1 limit 1", [userId]);
  if (!provider.rows[0]) return NextResponse.json({ error: "Provider profile required" }, { status: 403 });
  const id = randomUUID();
  await pool.query(
    "insert into listings(id,provider_id,ward_id,kind,category,title,description,quantity,unit,status) values($1,$2,$3,$4,$5,$6,$7,$8,$9,'SUBMITTED')",
    [id, provider.rows[0].id, body.wardId, body.kind, body.category, body.title, body.description ?? "", body.quantity ?? null, body.unit ?? null],
  );
  await pool.query(
    "insert into listing_contacts(listing_id,phone,sms,whatsapp,phone_consent,sms_consent,whatsapp_consent,in_app_chat) values($1,null,null,null,false,false,false,$2)",
    [id, body.inAppChat === true],
  );
  await pool.query("insert into listing_events(listing_id,actor_id,action) values($1,$2,'submitted')", [id, userId]);
  return NextResponse.json({ id, status: "SUBMITTED" }, { status: 201 });
}
