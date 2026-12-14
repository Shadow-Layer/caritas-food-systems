import { getServerSession } from "next-auth";
import { NextResponse } from "next/server";
import { authOptions } from "@/lib/auth";
import { pool } from "@/lib/db";
import { decryptTotpSecret, verifyTotp } from "@/lib/account-security";
import { consumeRateLimit } from "@/lib/rate-limit";

export const runtime = "nodejs";

export async function POST(request: Request) {
  const session = await getServerSession(authOptions);
  const user = session?.user as { id?: string; role?: string } | undefined;
  if (!user?.id || !["review_moderator", "support", "administrator"].includes(user.role ?? "")) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  const rateLimit = await consumeRateLimit(`mfa-verify:${user.id}`, 5, 900);
  if (!rateLimit.allowed) return NextResponse.json({ error: "Too many MFA verification attempts." }, { status: 429 });
  let body: Record<string, unknown>;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON request." }, { status: 400 });
  }
  const code = typeof body.code === "string" ? body.code : "";
  const result = await pool.query(
    "select totp_pending_secret from users where id=$1 and deactivated_at is null",
    [user.id],
  );
  const pending = decryptTotpSecret(
    result.rows[0]?.totp_pending_secret ?? "",
    process.env.NEXTAUTH_SECRET ?? "",
  );
  if (!pending || !verifyTotp(pending, code)) {
    return NextResponse.json({ error: "Invalid verification code." }, { status: 400 });
  }
  await pool.query(
    `update users
     set totp_secret=$2,totp_pending_secret=null,totp_enabled_at=now(),
         auth_version=auth_version+1
     where id=$1`,
    [user.id, result.rows[0].totp_pending_secret],
  );
  return NextResponse.json({ enabled: true });
}
