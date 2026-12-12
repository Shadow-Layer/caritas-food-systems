import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { pool } from "@/lib/db";
import { randomUUID } from "node:crypto";

export async function POST(request: Request) {
  const session = await getServerSession(authOptions);
  const role = (session?.user as { role?: string } | undefined)?.role;
  if (!session?.user || !["support","administrator"].includes(role ?? "")) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  const body = await request.json();
  if (!body.authorityBasis?.trim()) {
    return NextResponse.json({ error: "Withdrawable authority is required" }, { status: 400 });
  }
  const id = randomUUID();
  await pool.query(
    "insert into assisted_enquiries(id,support_user_id,listing_id,subject,authority_basis,status) values($1,$2,$3,$4,$5,'OPEN')",
    [
      id,
      (session.user as { id: string }).id,
      body.listingId ?? null,
      body.subject ?? null,
      body.authorityBasis.trim(),
    ],
  );
  return NextResponse.json({ id, status: "OPEN" });
}
