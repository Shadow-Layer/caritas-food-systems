import { readFile } from "node:fs/promises";
import path from "node:path";
import { NextResponse } from "next/server";
import { pool } from "@/lib/db";
import { canDeliverMedia } from "@/lib/policy/media";
import { getMediaStorageDirectory } from "@/lib/media-storage";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  const result = await pool.query(
    `select m.status,m.withdrawn_at,m.storage_key,m.content_type,l.status as listing_status,l.expires_at
     from listing_media m join listings l on l.id=m.listing_id
     where m.id=$1`,
    [id],
  );
  const row = result.rows[0];
  if (!row || !row.expires_at ||
      !canDeliverMedia(row.status, row.listing_status, row.withdrawn_at, row.expires_at)) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }
  try {
    const file = await readFile(path.join(getMediaStorageDirectory(), row.storage_key));
    const contentType = row.content_type === "image/png" ? "image/png" : "image/jpeg";
    return new NextResponse(file, {
      headers: {
        "Content-Type": contentType,
        "Cache-Control": "private, no-store",
        "X-Content-Type-Options": "nosniff",
      },
    });
  } catch {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }
}
