import { NextResponse } from "next/server";
import { validateTestTileCoordinate } from "@/lib/map-config";

export const dynamic = "force-dynamic";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ z: string; x: string; y: string }> },
) {
  if (
    process.env.NEXT_PUBLIC_MAP_ENABLE_TEST_TILES !== "true" ||
    process.env.APP_ENV === "production"
  ) {
    return NextResponse.json({ error: "Test tiles are unavailable" }, { status: 404 });
  }
  const { z, x, y } = await params;
  const zoom = Number(z);
  if (
    !validateTestTileCoordinate(z, "z") ||
    !validateTestTileCoordinate(x, "x", zoom) ||
    !validateTestTileCoordinate(y, "y", zoom)
  ) {
    return NextResponse.json({ error: "Invalid tile coordinates" }, { status: 400 });
  }
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="256" height="256" viewBox="0 0 256 256">
  <rect width="256" height="256" fill="#dbe8df"/>
  <path d="M0 128H256M128 0V256" stroke="#93a99a" stroke-width="2"/>
  <text x="128" y="128" text-anchor="middle" font-family="sans-serif" font-size="16" fill="#17324d">Synthetic test tile</text>
</svg>`;
  return new NextResponse(svg, {
    headers: {
      "Content-Type": "image/svg+xml",
      "Cache-Control": "public, max-age=3600",
      "Content-Security-Policy": "default-src 'none'; script-src 'none'; style-src 'none'",
    },
  });
}
