import { NextResponse } from "next/server";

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
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="256" height="256" viewBox="0 0 256 256">
  <rect width="256" height="256" fill="#dbe8df"/>
  <path d="M0 128H256M128 0V256" stroke="#93a99a" stroke-width="2"/>
  <text x="128" y="116" text-anchor="middle" font-family="sans-serif" font-size="16" fill="#17324d">Synthetic tile</text>
  <text x="128" y="142" text-anchor="middle" font-family="sans-serif" font-size="12" fill="#52606b">${z}/${x}/${y}</text>
</svg>`;
  return new NextResponse(svg, {
    headers: {
      "Content-Type": "image/svg+xml",
      "Cache-Control": "public, max-age=3600",
    },
  });
}
