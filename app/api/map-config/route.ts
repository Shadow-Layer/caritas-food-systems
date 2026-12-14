import { NextResponse } from "next/server";
import { getMapConfig } from "@/lib/map-config";

export const dynamic = "force-dynamic";

export async function GET() {
  return NextResponse.json(getMapConfig(process.env), {
    headers: { "Cache-Control": "private, no-store" },
  });
}
