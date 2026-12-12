import bcrypt from "bcryptjs";
import { NextResponse } from "next/server";
import { pool } from "@/lib/db";
import { hashAuthToken, isSyntheticAuthEnabled } from "@/lib/authTokens";

export async function POST(request: Request) {
  if (!isSyntheticAuthEnabled(
    process.env.ENABLE_SYNTHETIC_AUTH,
    process.env.DATABASE_URL,
    process.env.NEXTAUTH_URL,
    process.env.APP_ENV,
  )) {
    return NextResponse.json({ error: "Local synthetic recovery is unavailable." }, { status: 503 });
  }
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
  const token = typeof body.token === "string" ? body.token : "";
  const password = typeof body.password === "string" ? body.password : "";
  if (!/^[a-f0-9]{64}$/.test(token) || password.length < 12 || password.length > 128) {
    return NextResponse.json({ error: "Invalid recovery request." }, { status: 400 });
  }
  const passwordHash = await bcrypt.hash(password, 12);
  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    const candidate = await client.query(
      `select user_id from auth_tokens
       where token_hash=$1 and purpose='recovery' and consumed_at is null and expires_at>now()`,
      [hashAuthToken(token)],
    );
    if (!candidate.rows[0]) {
      await client.query("ROLLBACK");
      return NextResponse.json({ error: "This recovery link is expired or already used." }, { status: 410 });
    }
    const activeUser = await client.query(
      "select id from users where id=$1 and deactivated_at is null for update",
      [candidate.rows[0].user_id],
    );
    if (!activeUser.rows[0]) {
      await client.query("ROLLBACK");
      return NextResponse.json({ error: "This recovery link is expired or already used." }, { status: 410 });
    }
    const claimed = await client.query(
      `update auth_tokens set consumed_at=now()
       where token_hash=$1 and purpose='recovery' and consumed_at is null and expires_at>now()
       returning user_id`,
      [hashAuthToken(token)],
    );
    if (!claimed.rows[0]) {
      await client.query("ROLLBACK");
      return NextResponse.json({ error: "This recovery link is expired or already used." }, { status: 410 });
    }
    await client.query(
      `update users set password_hash=$2,email_verified_at=coalesce(email_verified_at,now()),
       auth_version=auth_version+1
       where id=$1`,
      [candidate.rows[0].user_id, passwordHash],
    );
    await client.query("COMMIT");
    return NextResponse.json({ message: "Password reset." });
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
}
