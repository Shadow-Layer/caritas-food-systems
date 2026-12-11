import { NextResponse } from "next/server";
import { getPublicListing } from "@/lib/domain/listings";

export async function GET(
  _request: Request,
  { params }: { params: { id: string } },
) {
  const listing = await getPublicListing(params.id);
  if (!listing) return NextResponse.json({ error: "Not found" }, { status: 404 });
  return NextResponse.json({ listing });
}
