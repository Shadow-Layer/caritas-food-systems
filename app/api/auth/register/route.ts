import bcrypt from "bcryptjs";
import { randomUUID } from "node:crypto";
import { NextResponse } from "next/server";
import { pool } from "@/lib/db";
import { createAuthToken, isSyntheticAuthEnabled } from "@/lib/authTokens";
import { getRegistrationWardStatus, isAllowedRegistrationEmail } from "@/lib/account-security";
import { sendAuthMail } from "@/lib/mail";
import { consumeRateLimit } from "@/lib/rate-limit";

export async function POST(request: Request) {
  const syntheticMode = isSyntheticAuthEnabled(
    process.env.ENABLE_SYNTHETIC_AUTH,
    process.env.DATABASE_URL,
    process.env.NEXTAUTH_URL,
    process.env.APP_ENV,
  );
  let body: Record<string, unknown>;
  try {
    const parsed: unknown = await request.json();
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
      return NextResponse.json({ error: "Invalid JSON request." }, { status: 400 });
    }
    body = parsed as Record<string, unknown>;
  } catch {
    return NextResponse.json({ error: "Invalid JSON request." }, { status: 400 });
  }
  const name = typeof body.name === "string" ? body.name.trim() : "";
  const email = typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
  const password = typeof body.password === "string" ? body.password : "";
  const role = typeof body.role === "string" ? body.role : "";
  const providerName = typeof body.providerName === "string" ? body.providerName.trim() : "";
  const wardId = typeof body.wardId === "string" ? body.wardId : "";
  const providerType = typeof body.providerType === "string" ? body.providerType : "";
  if (
    !isAllowedRegistrationEmail(email, syntheticMode ? "true" : "false") ||
    !name ||
    name.length > 100 ||
    password.length < 12 ||
    password.length > 128 ||
    !["buyer", "provider"].includes(role) ||
    (role === "provider" &&
      (!providerName || providerName.length > 160 || !wardId || !["goods", "services"].includes(providerType)))
  ) {
    return NextResponse.json({ error: "Enter valid account details." }, { status: 400 });
  }
  const rateLimit = await consumeRateLimit(`register:${email}`, 10, 3600);
  if (!rateLimit.allowed) {
    return NextResponse.json({ error: "Too many registration attempts." }, { status: 429 });
  }

  const client = await pool.connect();
  const userId = randomUUID();
  const { token, tokenHash } = createAuthToken();
  try {
    await client.query("BEGIN");
    if (role === "provider") {
      const wardStatus = getRegistrationWardStatus(syntheticMode);
      const ward = await client.query(
        `select w.id from wards w
         join ward_register_imports i on i.version=w.import_version
         where w.id=$1 and i.status=$2`,
        [wardId, wardStatus],
      );
      if (!ward.rows[0]) {
        await client.query("ROLLBACK");
        return NextResponse.json({ error: "Choose an available synthetic ward." }, { status: 400 });
      }
    }

    await client.query(
      `insert into users(id,email,password_hash,name,role,email_verified_at)
       values($1,$2,$3,$4,$5,null)`,
      [userId, email, await bcrypt.hash(password, 12), name, role],
    );
    if (role === "provider") {
      await client.query(
        `insert into providers(id,user_id,name,ward_id,type)
         values($1,$2,$3,$4,$5)`,
        [randomUUID(), userId, providerName, wardId, providerType],
      );
    }
    await client.query(
      `insert into auth_tokens(id,user_id,purpose,token_hash,expires_at)
       values($1,$2,'verification',$3,now()+interval '24 hours')`,
      [randomUUID(), userId, tokenHash],
    );
    const verificationUrl = new URL(
      "/api/auth/verify",
      process.env.NEXTAUTH_URL ?? "http://127.0.0.1:3000",
    );
    verificationUrl.searchParams.set("token", token);
    await sendAuthMail(
      email,
      "verification",
      syntheticMode ? "Verify your fictional Caritas account" : "Verify your Caritas account",
      syntheticMode
        ? "This fictional local account is not a real service. Verify it here:"
        : "Verify your Caritas account:",
      verificationUrl.toString(),
    );
    await client.query("COMMIT");
    return NextResponse.json({ message: "Check the configured mail channel for a verification link." }, { status: 201 });
  } catch (error) {
    await client.query("ROLLBACK");
    if ((error as { code?: string }).code === "23505") {
      return NextResponse.json({ error: "That synthetic email is already registered." }, { status: 409 });
    }
    throw error;
  } finally {
    client.release();
  }
}
