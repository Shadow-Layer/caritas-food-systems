import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { pool } from "@/lib/db";
import { canModerateListing, type ApplicationRole } from "@/lib/policy/roles";

export async function POST(
  request: Request,
  { params }: { params: { id: string } },
) {
  const session = await getServerSession(authOptions);
  const role = (session?.user as { role?: ApplicationRole } | undefined)?.role;
  if (!role || !canModerateListing(role)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  const body = await request.json();
  const action = body.action;
  const actorId = (session!.user as { id: string }).id;
  if (!["approve","reject","withdraw","reconfirm"].includes(action)) {
    return NextResponse.json({ error: "Invalid action" }, { status: 400 });
  }
  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    let status: string;
    let expiresAt: string | null = null;
    if (action === "approve") {
      status = "PUBLISHED";
      const listing = await client.query("select kind from listings where id=$1", [params.id]);
      const kind = listing.rows[0]?.kind;
      expiresAt = kind === "service" ? "30 days" : "7 days";
    } else if (action === "reject") {
      status = "PENDING_CORRECTION";
    } else if (action === "withdraw") {
      status = "REMOVED";
      await client.query("update listings set withdrawn_at=now() where id=$1", [params.id]);
    } else {
      status = "PUBLISHED";
      const listing = await client.query("select kind from listings where id=$1", [params.id]);
      expiresAt = listing.rows[0]?.kind === "service" ? "30 days" : "7 days";
    }
    if (expiresAt) {
      await client.query(
        "update listings set status=$2,confirmed_at=now(),expires_at=now()+$3::interval,updated_at=now() where id=$1",
        [params.id, status, expiresAt],
      );
    } else {
      await client.query("update listings set status=$2,updated_at=now() where id=$1", [params.id, status]);
    }
    await client.query(
      "insert into listing_events(listing_id,actor_id,action,reason) values($1,$2,$3,$4)",
      [params.id, actorId, action, body.reason ?? null],
    );
    await client.query("COMMIT");
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
  return NextResponse.json({ status: action });
}
