import { NextResponse } from "next/server";
import { pool } from "@/lib/db";
import { validateEnvironment } from "@/lib/config/environment";

export const dynamic = "force-dynamic";

export async function GET() {
  const environment = validateEnvironment(process.env);
  if (!environment.ok) {
    return NextResponse.json(
      { status: "not_ready", error: environment.error },
      { status: 503, headers: { "Cache-Control": "no-store" } },
    );
  }
  try {
    await pool.query("select 1");
    return NextResponse.json(
      { status: "ready" },
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch {
    return NextResponse.json(
      { status: "not_ready", error: "database unavailable" },
      { status: 503, headers: { "Cache-Control": "no-store" } },
    );
  }
}
