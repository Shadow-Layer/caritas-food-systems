import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { pool } from "@/lib/db";
import { randomUUID } from "node:crypto";
import { parseOptionalTargetId } from "@/lib/policy/target-validation";

export async function POST(request: Request) {
  const session = await getServerSession(authOptions);
  if (!session?.user) return NextResponse.json({ error: "Sign-in required" }, { status: 401 });
  const body = await request.json().catch(() => null);
  if (
    !body ||
    typeof body !== "object" ||
    typeof body.body !== "string" ||
    !body.body.trim() ||
    body.body.trim().length > 4000
  ) {
    return NextResponse.json({ error: "Report required" }, { status: 400 });
  }
  const providerTarget = parseOptionalTargetId(body.providerId);
  const listingTarget = parseOptionalTargetId(body.listingId);
  if (!providerTarget.valid || !listingTarget.valid) {
    return NextResponse.json({ error: "Invalid report target" }, { status: 400 });
  }
  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    if (providerTarget.id) {
      const provider = await client.query(
        "select id from providers where id=$1 for key share",
        [providerTarget.id],
      );
      if (!provider.rows[0]) {
        await client.query("ROLLBACK");
        return NextResponse.json({ error: "Report target not found" }, { status: 404 });
      }
    }
    if (listingTarget.id) {
      const listing = await client.query(
        "select id from listings where id=$1 for key share",
        [listingTarget.id],
      );
      if (!listing.rows[0]) {
        await client.query("ROLLBACK");
        return NextResponse.json({ error: "Report target not found" }, { status: 404 });
      }
    }
    await client.query(
      "insert into private_reports(id,reporter_id,provider_id,listing_id,body,status) values($1,$2,$3,$4,$5,'OPEN')",
      [randomUUID(), (session.user as { id: string }).id, providerTarget.id, listingTarget.id, body.body.trim()],
    );
    await client.query("COMMIT");
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
  return NextResponse.json({ status: "OPEN" });
}
