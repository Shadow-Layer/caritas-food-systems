import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { pool } from "@/lib/db";
import { randomUUID } from "node:crypto";
import { canPostForum } from "@/lib/policy/trust";

export async function GET() {
  const result = await pool.query(
    "select id,title,body,created_at from forum_posts where status='PUBLISHED' order by created_at desc",
  );
  return NextResponse.json({ posts: result.rows });
}

export async function POST(request: Request) {
  const session = await getServerSession(authOptions);
  const role = (session?.user as { role?: string } | undefined)?.role;
  if (!session?.user || !role || !canPostForum(role)) {
    return NextResponse.json({ error: "Sign-in required" }, { status: 401 });
  }
  const body = await request.json().catch(() => null);
  if (
    !body ||
    typeof body !== "object" ||
    typeof body.title !== "string" ||
    typeof body.body !== "string" ||
    !body.title.trim() ||
    !body.body.trim() ||
    body.title.trim().length > 160 ||
    body.body.trim().length > 4000
  ) {
    return NextResponse.json({ error: "A title and body are required" }, { status: 400 });
  }
  await pool.query(
    "insert into forum_posts(id,author_id,title,body,status) values($1,$2,$3,$4,'PUBLISHED')",
    [randomUUID(), (session.user as { id: string }).id, body.title.trim(), body.body.trim()],
  );
  return NextResponse.json({ status: "PUBLISHED" });
}
