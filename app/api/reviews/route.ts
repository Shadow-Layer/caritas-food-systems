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
    typeof body.providerId !== "string" ||
    !body.providerId.trim() ||
    typeof body.body !== "string" ||
    !body.body.trim() ||
    body.body.trim().length > 4000 ||
    !Number.isInteger(body.rating) ||
    body.rating < 1 ||
    body.rating > 5
  ) {
    return NextResponse.json({ error: "Invalid review" }, { status: 400 });
  }
  const userId = (session.user as { id: string }).id;
  try {
    await pool.query(
      "insert into reviews(id,provider_id,reviewer_id,body,rating) values($1,$2,$3,$4,$5)",
      [randomUUID(), body.providerId.trim(), userId, body.body.trim(), body.rating],
    );
  } catch (error) {
    if ((error as { code?: string }).code === "23505") {
      await pool.query(
        "update reviews set body=$3,rating=$4,updated_at=now() where provider_id=$1 and reviewer_id=$2",
        [body.providerId.trim(), userId, body.body.trim(), body.rating],
      );
      return NextResponse.json({ status: "UPDATED" });
    }
    throw error;
  }
  return NextResponse.json({ status: "PUBLISHED" });
}
