import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { pool } from "@/lib/db";
import { canReplyToReview } from "@/lib/policy/trust";

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  const session = await getServerSession(authOptions);
  const role = (session?.user as { role?: string } | undefined)?.role;
  if (!session?.user || role !== "provider") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  const review = await pool.query(
    "select r.provider_id,p.user_id from reviews r join providers p on p.id=r.provider_id where r.id=$1",
    [id],
  );
  const row = review.rows[0];
  if (!row || !canReplyToReview(row.provider_id, row.provider_id) || row.user_id !== (session.user as { id: string }).id) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  const body = await request.json().catch(() => null);
  if (
    !body ||
    typeof body !== "object" ||
    typeof body.body !== "string" ||
    !body.body.trim() ||
    body.body.trim().length > 4000
  ) {
    return NextResponse.json({ error: "Reply must be between 1 and 4000 characters" }, { status: 400 });
  }
  await pool.query(
    "insert into review_replies(review_id,provider_id,body) values($1,$2,$3) on conflict(review_id) do update set body=excluded.body,updated_at=now()",
    [id, row.provider_id, body.body.trim()],
  );
  return NextResponse.json({ status: "PUBLISHED" });
}
