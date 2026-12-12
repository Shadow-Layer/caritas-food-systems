import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { pool } from "@/lib/db";
import { isValidConsentNumber } from "@/lib/policy/contact";

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  const session = await getServerSession(authOptions);
  if (!session?.user || (session.user as { role?: string }).role !== "provider") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  const body = await request.json();
  const channel = body.channel;
  if (!["phone","sms","whatsapp"].includes(channel)) {
    return NextResponse.json({ error: "Invalid channel" }, { status: 400 });
  }
  const userId = (session.user as { id: string }).id;
  const owner = await pool.query(
    "select p.id from providers p join listings l on l.provider_id=p.id where p.user_id=$1 and l.id=$2",
    [userId, id],
  );
  if (!owner.rows[0]) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  const value = typeof body.value === "string" ? body.value.trim() : "";
  const consent = body.consent === true;
  if (consent && !isValidConsentNumber(value)) {
    return NextResponse.json({ error: "Invalid contact number" }, { status: 400 });
  }
  const column = channel;
  const consentColumn = `${channel}_consent`;
  await pool.query(
    `update listing_contacts set ${column}=$2,${consentColumn}=$3,consent_updated_at=now() where listing_id=$1`,
    [id, consent ? value : null, consent],
  );
  return NextResponse.json({ channel, consent });
}
