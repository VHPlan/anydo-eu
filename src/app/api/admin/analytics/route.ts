import { NextResponse, type NextRequest } from "next/server";
import { isAdminAuthenticated } from "@/lib/admin-auth";
import {
  buildAnalyticsSummary,
  listVisitorSessions,
  type AnalyticsRange,
} from "@/lib/visitor-analytics";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const ALLOWED_RANGES = new Set<AnalyticsRange>(["24h", "7d", "30d", "all"]);

export async function GET(request: NextRequest) {
  const authed = await isAdminAuthenticated();
  if (!authed) {
    return NextResponse.json({ error: "UNAUTHORIZED" }, { status: 401 });
  }

  const rawRange = request.nextUrl.searchParams.get("range") ?? "7d";
  const range: AnalyticsRange = ALLOWED_RANGES.has(rawRange as AnalyticsRange)
    ? (rawRange as AnalyticsRange)
    : "7d";

  try {
    const { storageMode, sessions } = await listVisitorSessions(500);
    const summary = buildAnalyticsSummary(sessions, range, storageMode);
    return NextResponse.json(summary, {
      headers: {
        "Cache-Control": "no-store, max-age=0",
      },
    });
  } catch (error) {
    console.error("[admin/analytics] error:", error);
    return NextResponse.json({ error: "Failed to load analytics" }, { status: 500 });
  }
}
