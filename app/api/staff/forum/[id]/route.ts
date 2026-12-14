import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { pool } from "@/lib/db";
import { canModerateForum } from "@/lib/policy/trust";
import { isStaffMfaSatisfied } from "@/lib/account-security";
import { isSyntheticAuthEnabled } from "@/lib/authTokens";

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  const session = await getServerSession(authOptions);
  const role = (session?.user as { role?: string } | undefined)?.role;
  if (!session?.user || !role || !canModerateForum(role)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  const syntheticMode = isSyntheticAuthEnabled(
    process.env.ENABLE_SYNTHETIC_AUTH,
    process.env.DATABASE_URL,
    process.env.NEXTAUTH_URL,
    process.env.APP_ENV,
  );
  const mfaVerified = (session.user as { mfaVerified?: boolean }).mfaVerified;
  if (!isStaffMfaSatisfied(role, mfaVerified, syntheticMode)) {
    return NextResponse.json({ error: "MFA verification is required." }, { status: 403 });
  }
  const body = await request.json().catch(() => null);
  if (!body || typeof body !== "object") {
    return NextResponse.json({ error: "Invalid status" }, { status: 400 });
  }
  const reason = typeof body.reason === "string" ? body.reason.trim() : "";
  if (!["PUBLISHED","HIDDEN","REMOVED"].includes(body.status)) {
    return NextResponse.json({ error: "Invalid status" }, { status: 400 });
  }
  if (reason.length < 3 || reason.length > 500) {
    return NextResponse.json({ error: "A moderation reason is required" }, { status: 400 });
  }
  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    const updated = await client.query(
      "update forum_posts set status=$2 where id=$1 and status!=$2 returning id",
      [id, body.status],
    );
    if (!updated.rows[0]) {
      await client.query("ROLLBACK");
      return NextResponse.json({ error: "Forum post not found or unchanged" }, { status: 409 });
    }
    await client.query(
      "insert into forum_events(forum_post_id,actor_id,action,reason) values($1,$2,$3,$4)",
      [id, (session.user as { id: string }).id, body.status, reason],
    );
    await client.query("COMMIT");
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
  return NextResponse.json({ status: body.status });
}
