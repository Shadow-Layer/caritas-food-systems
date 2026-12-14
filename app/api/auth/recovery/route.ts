import { randomUUID } from "node:crypto";
import { NextResponse } from "next/server";
import { pool } from "@/lib/db";
import { createAuthToken, isSyntheticAuthEnabled, isSyntheticTestEmail } from "@/lib/authTokens";
import { isAllowedRegistrationEmail } from "@/lib/account-security";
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
  const email = typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
  if (!isAllowedRegistrationEmail(email, syntheticMode ? "true" : "false")) {
    return NextResponse.json({ message: "If the account exists, a recovery link has been captured." });
  }
  const rateLimit = await consumeRateLimit(`recovery:${email}`, 5, 900);
  if (!rateLimit.allowed) {
    return NextResponse.json({ message: "If the account exists, a recovery link has been captured." });
  }
  if (
    isAllowedRegistrationEmail(email, syntheticMode ? "true" : "false") &&
    (syntheticMode ? isSyntheticTestEmail(email) : true)
  ) {
    const client = await pool.connect();
    try {
      await client.query("BEGIN");
      const user = await client.query(
        "select id from users where lower(email)=lower($1) and deactivated_at is null for update",
        [email],
      );
      if (user.rows[0]) {
        await client.query(
          `update auth_tokens set consumed_at=now()
           where user_id=$1 and purpose='recovery' and consumed_at is null`,
          [user.rows[0].id],
        );
        const { token, tokenHash } = createAuthToken();
        await client.query(
          `insert into auth_tokens(id,user_id,purpose,token_hash,expires_at)
           values($1,$2,'recovery',$3,now()+interval '1 hour')`,
          [randomUUID(), user.rows[0].id, tokenHash],
        );
        const recoveryUrl = new URL(
          "/auth/recovery",
          process.env.NEXTAUTH_URL ?? "http://127.0.0.1:3000",
        );
        recoveryUrl.searchParams.set("token", token);
        await sendAuthMail(
          email,
          "recovery",
          syntheticMode ? "Reset your fictional Caritas account password" : "Reset your Caritas account password",
          syntheticMode
            ? "This fictional local account is not a real service. Reset it here:"
            : "Reset your Caritas account:",
          recoveryUrl.toString(),
        );
      }
      await client.query("COMMIT");
    } catch (error) {
      await client.query("ROLLBACK");
      throw error;
    } finally {
      client.release();
    }
  }
  return NextResponse.json({
    message: "If the account exists, a recovery link has been captured in local mail.",
  });
}
