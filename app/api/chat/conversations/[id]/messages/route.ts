import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { pool } from "@/lib/db";
import { randomUUID } from "node:crypto";
import { canAccessConversation, validateChatMessage } from "@/lib/policy/chat";

export const dynamic = "force-dynamic";

function privateJson(body: unknown, status = 200) {
  return NextResponse.json(body, {
    status,
    headers: { "Cache-Control": "private, no-store" },
  });
}

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  const session = await getServerSession(authOptions);
  if (!session?.user) return privateJson({ error: "Sign-in required" }, 401);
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
  if (!conversation) return privateJson({ error: "Not found" }, 404);
  if (
    (session.user as { role?: string }).role === "deactivated" ||
    !conversation.buyer_active ||
    !conversation.provider_active ||
    !canAccessConversation([conversation.buyer_id, conversation.provider_user_id], userId)
  ) {
    return privateJson({ error: "Forbidden" }, 403);
  }
  const messages = await pool.query(
    "select id,sender_id,body,created_at from messages where conversation_id=$1 order by created_at",
    [id],
  );
  return privateJson({ messages: messages.rows });
}

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  const session = await getServerSession(authOptions);
  if (!session?.user) return privateJson({ error: "Sign-in required" }, 401);
  const userId = (session.user as { id: string }).id;
  const role = (session.user as { role?: string }).role;
  if (role === "deactivated") return privateJson({ error: "Forbidden" }, 403);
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
  if (!conversation) return privateJson({ error: "Not found" }, 404);
  if (
    !conversation.buyer_active ||
    !conversation.provider_active ||
    !canAccessConversation([conversation.buyer_id, conversation.provider_user_id], userId)
  ) {
    return privateJson({ error: "Forbidden" }, 403);
  }
  const body = await request.json().catch(() => null);
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return privateJson({ error: "Invalid message" }, 400);
  }
  const validated = validateChatMessage(body.body);
  if (!validated.valid) return privateJson({ error: validated.message }, 400);
  await pool.query(
    "insert into messages(id,conversation_id,sender_id,body) values($1,$2,$3,$4)",
    [randomUUID(), id, userId, (body.body as string).trim()],
  );
  return privateJson({ status: "SENT" });
}
