import { readFile } from "node:fs/promises";
import path from "node:path";
import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { pool } from "@/lib/db";
import { canModerateListing, type ApplicationRole } from "@/lib/policy/roles";
import { getMediaStorageDirectory, isValidMediaStorageKey } from "@/lib/media-storage";
import { isStaffMfaSatisfied } from "@/lib/account-security";
import { isSyntheticAuthEnabled } from "@/lib/authTokens";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const session = await getServerSession(authOptions);
  const role = (session?.user as { role?: ApplicationRole } | undefined)?.role;
  if (!role || !canModerateListing(role)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  const syntheticMode = isSyntheticAuthEnabled(
    process.env.ENABLE_SYNTHETIC_AUTH,
    process.env.DATABASE_URL,
    process.env.NEXTAUTH_URL,
    process.env.APP_ENV,
  );
  const mfaVerified = (session?.user as { mfaVerified?: boolean } | undefined)?.mfaVerified;
  if (!isStaffMfaSatisfied(role, mfaVerified, syntheticMode)) {
    return NextResponse.json({ error: "MFA verification is required." }, { status: 403 });
  }

  const { id } = await params;
  const result = await pool.query(
    "select storage_key,content_type from listing_media where id=$1 and status='QUARANTINED'",
    [id],
  );
  const media = result.rows[0];
  if (!media || !isValidMediaStorageKey(media.storage_key)) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }
  try {
    const file = await readFile(path.join(getMediaStorageDirectory(), media.storage_key));
    return new NextResponse(file, {
      headers: {
        "Content-Type": media.content_type === "image/png" ? "image/png" : "image/jpeg",
        "Cache-Control": "private, no-store",
        "X-Content-Type-Options": "nosniff",
      },
    });
  } catch {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }
}
