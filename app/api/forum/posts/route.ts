import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { pool } from "@/lib/db";
import { randomUUID } from "node:crypto";

export async function GET() {
  const result = await pool.query(
    "select id,title,body,created_at from forum_posts where status='PUBLISHED' order by created_at desc",
  );
  return NextResponse.json({ posts: result.rows });
}

export async function POST(request: Request) {
  const session = await getServerSession(authOptions);
  if (!session?.user) return NextResponse.json({ error: "Sign-in required" }, { status: 401 });
  const body = await request.json();
  if (!body.title || !body.body) return NextResponse.json({ error: "Title and body required" }, { status: 400 });
  await pool.query(
    "insert into forum_posts(id,author_id,title,body,status) values($1,$2,$3,$4,'PUBLISHED')",
    [randomUUID(), (session.user as { id: string }).id, body.title, body.body],
  );
  return NextResponse.json({ status: "PUBLISHED" });
}
