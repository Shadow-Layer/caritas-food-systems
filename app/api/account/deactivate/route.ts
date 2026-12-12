import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { pool } from "@/lib/db";

function hasTrustedOrigin(request: Request) {
  const origin = request.headers.get("origin");
  if (!origin) return false;

  const allowedOrigins = [new URL(request.url).origin];
  if (process.env.NEXTAUTH_URL) {
    try {
      allowedOrigins.push(new URL(process.env.NEXTAUTH_URL).origin);
    } catch {
      return false;
    }
  }
  return allowedOrigins.includes(origin);
}

export async function POST(request: Request) {
  if (!hasTrustedOrigin(request)) {
    return NextResponse.json({ error: "Cross-origin request rejected." }, { status: 403 });
  }

  const session = await getServerSession(authOptions);
  const userId = (session?.user as { id?: string } | undefined)?.id;
  if (!userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    const activeUser = await client.query(
      "select id from users where id=$1 and deactivated_at is null for update",
      [userId],
    );
    if (!activeUser.rows[0]) {
      await client.query("ROLLBACK");
      return NextResponse.json({ error: "Account is already deactivated." }, { status: 409 });
    }
    await client.query(
      "update users set deactivated_at=now(),auth_version=auth_version+1 where id=$1",
      [userId],
    );
    await client.query(
      "update providers set deactivated_at=coalesce(deactivated_at,now()) where user_id=$1",
      [userId],
    );
    await client.query(
      `with removed as (
         update listings set status='REMOVED',withdrawn_at=coalesce(withdrawn_at,now()),updated_at=now()
         where provider_id in (select id from providers where user_id=$1) and status <> 'REMOVED'
         returning id
       )
       insert into listing_events(listing_id,actor_id,action,reason)
       select id,$1,'account_deactivated','Provider account deactivated' from removed`,
      [userId],
    );
    await client.query(
      "update auth_tokens set consumed_at=coalesce(consumed_at,now()) where user_id=$1",
      [userId],
    );
    await client.query("COMMIT");
    return NextResponse.json({ message: "Account deactivated." });
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
}
