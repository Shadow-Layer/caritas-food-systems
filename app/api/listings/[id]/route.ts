import { NextResponse } from "next/server";
import { getPublicListing } from "@/lib/domain/listings";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  const listing = await getPublicListing(id);
  if (!listing) return NextResponse.json({ error: "Not found" }, { status: 404 });
  const safeListing = { ...listing };
  delete (safeListing as Partial<typeof listing>).phone;
  delete (safeListing as Partial<typeof listing>).sms;
  delete (safeListing as Partial<typeof listing>).whatsapp;
  delete (safeListing as Record<string, unknown>).phone_consent;
  delete (safeListing as Record<string, unknown>).sms_consent;
  delete (safeListing as Record<string, unknown>).whatsapp_consent;
  return NextResponse.json({ listing: safeListing });
}
