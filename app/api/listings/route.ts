import { NextResponse } from "next/server";
import { searchPublicListings } from "@/lib/domain/listings";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const listings = await searchPublicListings({
    q: searchParams.get("q") ?? undefined,
    district: searchParams.get("district") ?? undefined,
    ward: searchParams.get("ward") ?? undefined,
    category: searchParams.get("category") ?? undefined,
  });
  const safeListings = listings.map((listing) => {
    const safeListing = { ...listing };
    delete (safeListing as Partial<typeof listing>).phone;
    delete (safeListing as Partial<typeof listing>).sms;
    delete (safeListing as Partial<typeof listing>).whatsapp;
    delete (safeListing as Record<string, unknown>).phone_consent;
    delete (safeListing as Record<string, unknown>).sms_consent;
    delete (safeListing as Record<string, unknown>).whatsapp_consent;
    return safeListing;
  });
  return NextResponse.json({ listings: safeListings });
}
