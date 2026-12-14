import { getServerSession } from "next-auth";
import { NextResponse } from "next/server";
import { authOptions } from "@/lib/auth";
import { pool } from "@/lib/db";
import {
  encryptTotpSecret,
  generateTotpSecret,
} from "@/lib/account-security";
import { consumeRateLimit } from "@/lib/rate-limit";

export const runtime = "nodejs";

export async function POST() {
  const session = await getServerSession(authOptions);
  const user = session?.user as { id?: string; role?: string } | undefined;
  if (!user?.id || !["review_moderator", "support", "administrator"].includes(user.role ?? "")) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  const rateLimit = await consumeRateLimit(`mfa-enroll:${user.id}`, 5, 900);
  if (!rateLimit.allowed) return NextResponse.json({ error: "Too many MFA enrollment attempts." }, { status: 429 });
  const secret = generateTotpSecret();
  const encrypted = encryptTotpSecret(secret, process.env.NEXTAUTH_SECRET ?? "");
  await pool.query(
    "update users set totp_pending_secret=$2 where id=$1",
    [user.id, encrypted],
  );
  const issuer = "Caritas Food Systems";
  const uri = `otpauth://totp/${encodeURIComponent(issuer)}:${encodeURIComponent(user.id)}?secret=${secret}&issuer=${encodeURIComponent(issuer)}&digits=6&period=30`;
  return NextResponse.json({ secret, uri });
}
