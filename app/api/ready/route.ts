import { NextResponse } from "next/server";
import { pool } from "@/lib/db";
import { validateEnvironment } from "@/lib/config/environment.mjs";
import { inspectDatabaseReadiness } from "@/lib/ops/readiness";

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
    const schema = await inspectDatabaseReadiness(pool);
    if (!schema.ready) {
      return NextResponse.json(
        { status: "not_ready", error: "database schema is incomplete" },
        { status: 503, headers: { "Cache-Control": "no-store" } },
      );
    }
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
