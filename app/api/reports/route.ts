import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { pool } from "@/lib/db";
import { randomUUID } from "node:crypto";

export async function POST(request: Request) {
  const session = await getServerSession(authOptions);
  if (!session?.user) return NextResponse.json({ error: "Sign-in required" }, { status: 401 });
  const body = await request.json().catch(() => null);
  if (
    !body ||
    typeof body !== "object" ||
    typeof body.body !== "string" ||
    !body.body.trim() ||
    body.body.trim().length > 4000 ||
    (body.providerId !== undefined && typeof body.providerId !== "string") ||
    (body.listingId !== undefined && typeof body.listingId !== "string")
  ) {
    return NextResponse.json({ error: "Report required" }, { status: 400 });
  }
  await pool.query(
    "insert into private_reports(id,reporter_id,provider_id,listing_id,body,status) values($1,$2,$3,$4,$5,'OPEN')",
    [randomUUID(), (session.user as { id: string }).id, body.providerId ?? null, body.listingId ?? null, body.body.trim()],
  );
  return NextResponse.json({ status: "OPEN" });
}
