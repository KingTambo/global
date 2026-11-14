import { runPriceAlertChecks } from "@/lib/alerts/run-price-alert-checks";
import { NextRequest, NextResponse } from "next/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
/** Allow enough time for sequential SerpApi searches on Pro / Fluid. */
export const maxDuration = 300;

function isAuthorized(request: NextRequest): boolean {
  const secret = process.env.CRON_SECRET?.trim();
  if (!secret) return false;

  const auth = request.headers.get("authorization");
  if (auth === `Bearer ${secret}`) return true;

  // Manual trigger: /api/cron/price-alerts?secret=...
  const querySecret = request.nextUrl.searchParams.get("secret");
  return querySecret === secret;
}

async function handle(request: NextRequest) {
  if (!isAuthorized(request)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const summary = await runPriceAlertChecks();
    return NextResponse.json({
      ok: true,
      ranAt: new Date().toISOString(),
      ...summary,
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Price alert cron failed.";
    return NextResponse.json({ ok: false, error: message }, { status: 500 });
  }
}

/** Vercel Cron uses GET. */
export async function GET(request: NextRequest) {
  return handle(request);
}

/** Manual/ops trigger. */
export async function POST(request: NextRequest) {
  return handle(request);
}
