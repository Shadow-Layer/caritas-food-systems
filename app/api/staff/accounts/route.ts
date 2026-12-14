import bcrypt from "bcryptjs";
import { randomUUID } from "node:crypto";
import { getServerSession } from "next-auth";
import { NextResponse } from "next/server";
import { authOptions } from "@/lib/auth";
import { isAllowedRegistrationEmail } from "@/lib/account-security";
import { isSyntheticAuthEnabled } from "@/lib/authTokens";
import { pool } from "@/lib/db";
import { consumeRateLimit } from "@/lib/rate-limit";

export const runtime = "nodejs";

export async function POST(request: Request) {
  const session = await getServerSession(authOptions);
  const actor = session?.user as { id?: string; role?: string; mfaVerified?: boolean } | undefined;
  if (!actor?.id || actor.role !== "administrator") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  const syntheticMode = isSyntheticAuthEnabled(
    process.env.ENABLE_SYNTHETIC_AUTH,
    process.env.DATABASE_URL,
    process.env.NEXTAUTH_URL,
    process.env.APP_ENV,
  );
  if (!syntheticMode && !actor.mfaVerified) {
    return NextResponse.json({ error: "MFA verification is required." }, { status: 403 });
  }
  const rateLimit = await consumeRateLimit(`staff-provision:${actor.id}`, 10, 3600);
  if (!rateLimit.allowed) {
    return NextResponse.json({ error: "Too many provisioning attempts." }, { status: 429 });
  }
  let body: Record<string, unknown>;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON request." }, { status: 400 });
  }
  const name = typeof body.name === "string" ? body.name.trim() : "";
  const email = typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
  const password = typeof body.password === "string" ? body.password : "";
  const role = typeof body.role === "string" ? body.role : "";
  if (
    !name ||
    name.length > 100 ||
    !isAllowedRegistrationEmail(email, syntheticMode ? "true" : "false") ||
    password.length < 12 ||
    password.length > 128 ||
    !["review_moderator", "support"].includes(role)
  ) {
    return NextResponse.json({ error: "Enter valid staff account details." }, { status: 400 });
  }
  try {
    await pool.query(
      `insert into users(
        id,email,password_hash,name,role,email_verified_at,
        provisioned_by,provisioned_at
      ) values($1,$2,$3,$4,$5,now(),$6,now())`,
      [randomUUID(), email, await bcrypt.hash(password, 12), name, role, actor.id],
    );
  } catch (error) {
    if ((error as { code?: string }).code === "23505") {
      return NextResponse.json({ error: "That account email is already provisioned." }, { status: 409 });
    }
    throw error;
  }
  return NextResponse.json({ provisioned: true }, { status: 201 });
}
