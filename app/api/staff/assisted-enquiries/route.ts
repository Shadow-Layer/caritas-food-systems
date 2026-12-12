import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { pool } from "@/lib/db";
import { randomUUID } from "node:crypto";
import { canManageAssistedEnquiry } from "@/lib/policy/trust";

export async function GET() {
  const session = await getServerSession(authOptions);
  const role = (session?.user as { role?: string } | undefined)?.role;
  if (!session?.user || !role || !canManageAssistedEnquiry(role)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  const userId = (session.user as { id: string }).id;
  const result = await pool.query(
    `select id,listing_id,subject,authority_basis,status,outcome,created_at,closed_at
     from assisted_enquiries
     where support_user_id=$1 or $2='administrator'
     order by created_at desc`,
    [userId, role],
  );
  return NextResponse.json({ enquiries: result.rows });
}

export async function POST(request: Request) {
  const session = await getServerSession(authOptions);
  const role = (session?.user as { role?: string } | undefined)?.role;
  if (!session?.user || !role || !canManageAssistedEnquiry(role)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  const body = await request.json().catch(() => null);
  if (
    !body ||
    typeof body !== "object" ||
    typeof body.authorityBasis !== "string" ||
    !body.authorityBasis.trim() ||
    body.authorityBasis.trim().length > 500 ||
    (body.subject !== undefined &&
      (typeof body.subject !== "string" || body.subject.trim().length > 160))
  ) {
    return NextResponse.json({ error: "Withdrawable authority is required" }, { status: 400 });
  }
  const id = randomUUID();
  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    await client.query(
      "insert into assisted_enquiries(id,support_user_id,listing_id,subject,authority_basis,status) values($1,$2,$3,$4,$5,'OPEN')",
      [
        id,
        (session.user as { id: string }).id,
        body.listingId ?? null,
        typeof body.subject === "string" && body.subject.trim() ? body.subject.trim() : null,
        body.authorityBasis.trim(),
      ],
    );
    await client.query(
      "insert into assisted_enquiry_events(enquiry_id,actor_id,action,reason) values($1,$2,'authority_recorded',$3)",
      [id, (session.user as { id: string }).id, body.authorityBasis.trim()],
    );
    await client.query("COMMIT");
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
  return NextResponse.json({ id, status: "OPEN" });
}
