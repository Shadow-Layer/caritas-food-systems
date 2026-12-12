import { NextResponse } from "next/server";
import { pool } from "@/lib/db";
import { hashAuthToken, isSyntheticAuthEnabled } from "@/lib/authTokens";

export async function GET(request: Request) {
  if (!isSyntheticAuthEnabled(
    process.env.ENABLE_SYNTHETIC_AUTH,
    process.env.DATABASE_URL,
    process.env.NEXTAUTH_URL,
    process.env.APP_ENV,
  )) {
    return new Response("Local synthetic verification is unavailable.", { status: 503 });
  }
  const token = new URL(request.url).searchParams.get("token") ?? "";
  if (!/^[a-f0-9]{64}$/.test(token)) return new Response("Invalid verification link.", { status: 400 });
  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    const candidate = await client.query(
      `select user_id from auth_tokens
       where token_hash=$1 and purpose='verification' and consumed_at is null and expires_at>now()`,
      [hashAuthToken(token)],
    );
    if (!candidate.rows[0]) {
      await client.query("ROLLBACK");
      return new Response("This verification link is expired or already used.", { status: 410 });
    }
    const activeUser = await client.query(
      "select id from users where id=$1 and deactivated_at is null for update",
      [candidate.rows[0].user_id],
    );
    if (!activeUser.rows[0]) {
      await client.query("ROLLBACK");
      return new Response("This verification link is expired or already used.", { status: 410 });
    }
    const claimed = await client.query(
      `update auth_tokens set consumed_at=now()
       where token_hash=$1 and purpose='verification' and consumed_at is null and expires_at>now()
       returning user_id`,
      [hashAuthToken(token)],
    );
    if (!claimed.rows[0]) {
      await client.query("ROLLBACK");
      return new Response("This verification link is expired or already used.", { status: 410 });
    }
    await client.query(
      "update users set email_verified_at=coalesce(email_verified_at,now()) where id=$1",
      [candidate.rows[0].user_id],
    );
    await client.query("COMMIT");
    return NextResponse.redirect(new URL("/auth/login?verified=1", request.url), 303);
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
}
