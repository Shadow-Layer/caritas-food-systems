import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { pool } from "@/lib/db";
import { randomUUID } from "node:crypto";
import { canAccessConversation } from "@/lib/policy/chat";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  const session = await getServerSession(authOptions);
  if (!session?.user) return NextResponse.json({ error: "Sign-in required" }, { status: 401 });
  const userId = (session.user as { id: string }).id;
  const result = await pool.query(
    `select c.id,c.buyer_id,p.user_id as provider_user_id,
            (p.deactivated_at is null and pu.deactivated_at is null) as provider_active,
            (bu.deactivated_at is null) as buyer_active
     from conversations c
     join providers p on p.id=c.provider_id
     join users pu on pu.id=p.user_id
     join users bu on bu.id=c.buyer_id
     where c.id=$1`,
    [id],
  );
  const conversation = result.rows[0];
  if (!conversation) return NextResponse.json({ error: "Not found" }, { status: 404 });
  if (
    (session.user as { role?: string }).role === "deactivated" ||
    !conversation.buyer_active ||
    !conversation.provider_active ||
    !canAccessConversation([conversation.buyer_id, conversation.provider_user_id], userId)
  ) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  const messages = await pool.query(
    "select id,sender_id,body,created_at from messages where conversation_id=$1 order by created_at",
    [id],
  );
  return NextResponse.json({ messages: messages.rows });
}

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  const session = await getServerSession(authOptions);
  if (!session?.user) return NextResponse.json({ error: "Sign-in required" }, { status: 401 });
  const userId = (session.user as { id: string }).id;
  const role = (session.user as { role?: string }).role;
  if (role === "deactivated") return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  const result = await pool.query(
    `select c.id,c.buyer_id,p.user_id as provider_user_id,
            (p.deactivated_at is null and pu.deactivated_at is null) as provider_active,
            (bu.deactivated_at is null) as buyer_active
     from conversations c
     join providers p on p.id=c.provider_id
     join users pu on pu.id=p.user_id
     join users bu on bu.id=c.buyer_id
     where c.id=$1`,
    [id],
  );
  const conversation = result.rows[0];
  if (!conversation) return NextResponse.json({ error: "Not found" }, { status: 404 });
  if (
    !conversation.buyer_active ||
    !conversation.provider_active ||
    !canAccessConversation([conversation.buyer_id, conversation.provider_user_id], userId)
  ) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  const body = await request.json();
  if (!body.body?.trim()) return NextResponse.json({ error: "Message required" }, { status: 400 });
  await pool.query(
    "insert into messages(id,conversation_id,sender_id,body) values($1,$2,$3,$4)",
    [randomUUID(), id, userId, body.body.trim()],
  );
  return NextResponse.json({ status: "SENT" });
}
