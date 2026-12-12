import { randomUUID } from "node:crypto";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";
import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { pool } from "@/lib/db";
import { validateMediaUpload } from "@/lib/policy/media";
import { getMediaStorageDirectory } from "@/lib/media-storage";

export const runtime = "nodejs";

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  const session = await getServerSession(authOptions);
  const role = (session?.user as { role?: string } | undefined)?.role;
  if (!session?.user || role !== "provider") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  const listing = await pool.query(
    `select l.id from listings l join providers p on p.id=l.provider_id
     where l.id=$1 and p.user_id=$2`,
    [id, (session.user as { id: string }).id],
  );
  if (!listing.rows[0]) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const form = await request.formData();
  const file = form.get("photo");
  if (!(file instanceof File)) {
    return NextResponse.json({ error: "A photo file is required" }, { status: 400 });
  }
  const validation = validateMediaUpload(file.type, file.size);
  if (!validation.ok) {
    return NextResponse.json({ error: validation.error }, { status: 400 });
  }

  const input = Buffer.from(await file.arrayBuffer());
  const jpeg = input[0] === 0xff && input[1] === 0xd8 && input[2] === 0xff;
  const png = input[0] === 0x89 && input[1] === 0x50 &&
    input[2] === 0x4e && input[3] === 0x47;
  if ((file.type === "image/jpeg" && !jpeg) ||
      (file.type === "image/png" && !png)) {
    return NextResponse.json({ error: "File content does not match its declared type" }, { status: 400 });
  }

  const output = file.type === "image/jpeg"
    ? await sharp(input).rotate().resize({ width: 1600, height: 1600, fit: "inside", withoutEnlargement: true }).jpeg({ quality: 82 }).toBuffer()
    : await sharp(input).rotate().resize({ width: 1600, height: 1600, fit: "inside", withoutEnlargement: true }).png({ compressionLevel: 9 }).toBuffer();

  const mediaId = randomUUID();
  const storageKey = `${mediaId}.${file.type === "image/png" ? "png" : "jpg"}`;
  const directory = getMediaStorageDirectory();
  await mkdir(directory, { recursive: true, mode: 0o700 });
  await writeFile(path.join(directory, storageKey), output, { mode: 0o600 });

  await pool.query(
    `insert into listing_media(
      id,listing_id,status,original_name,content_type,size_bytes,storage_key
    ) values($1,$2,'QUARANTINED',$3,$4,$5,$6)`,
    [mediaId, id, file.name.slice(0, 255), file.type, output.length, storageKey],
  );
  return NextResponse.json({ id: mediaId, status: "QUARANTINED" }, { status: 201 });
}
