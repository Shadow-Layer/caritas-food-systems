import { NextResponse } from "next/server";
import { searchPublicListings } from "@/lib/domain/listings";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const listings = await searchPublicListings({
    q: searchParams.get("q") ?? undefined,
    district: searchParams.get("district") ?? undefined,
    ward: searchParams.get("ward") ?? undefined,
    category: searchParams.get("category") ?? undefined,
  });
  return NextResponse.json({
    markers: listings
      .map((listing) => listing.map_marker)
      .filter((marker) => marker !== null),
  });
}
