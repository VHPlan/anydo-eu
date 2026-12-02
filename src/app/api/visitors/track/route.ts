import { NextResponse, type NextRequest } from "next/server";
import {
  extractGeoFromHeaders,
  isBotUserAgent,
  parseUserAgent,
  recordVisitorEvent,
  sanitizePath,
  sanitizeReferrer,
} from "@/lib/visitor-analytics";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

interface TrackPayload {
  id?: unknown;
  path?: unknown;
  referrer?: unknown;
  durationSeconds?: unknown;
}

export async function POST(request: NextRequest) {
  try {
    const userAgent = request.headers.get("user-agent") ?? "";
    if (isBotUserAgent(userAgent)) {
      return NextResponse.json({ ok: true, ignored: "bot" }, { status: 202 });
    }

    const rawBody = await request.text();
    if (!rawBody || rawBody.length > 4096) {
      return NextResponse.json({ error: "Invalid payload" }, { status: 400 });
    }

    let body: TrackPayload;
    try {
      body = JSON.parse(rawBody) as TrackPayload;
    } catch {
      return NextResponse.json({ error: "Malformed JSON" }, { status: 400 });
    }

    const id = typeof body.id === "string" ? body.id.trim() : "";
    if (!/^[a-zA-Z0-9_-]{8,64}$/.test(id)) {
      return NextResponse.json({ error: "Invalid session id" }, { status: 400 });
    }

    const cleanPath = sanitizePath(typeof body.path === "string" ? body.path : "/");
    if (cleanPath.startsWith("/admin") || cleanPath.startsWith("/api")) {
      return NextResponse.json({ ok: true, ignored: "internal" }, { status: 202 });
    }

    const durationSeconds =
      typeof body.durationSeconds === "number" && Number.isFinite(body.durationSeconds)
        ? body.durationSeconds
        : 0;

    const host = request.headers.get("host")?.split(":")[0];
    const referrer = sanitizeReferrer(
      typeof body.referrer === "string" ? body.referrer : null,
      host,
    );

    const { country, city } = extractGeoFromHeaders(request.headers);
    const { device, browser, os } = parseUserAgent(userAgent);

    await recordVisitorEvent({
      id,
      path: cleanPath,
      referrer,
      durationSeconds,
      country,
      city,
      device,
      browser,
      os,
    });

    return NextResponse.json({ ok: true }, { status: 200 });
  } catch (error) {
    console.error("[visitors/track] error:", error);
    return NextResponse.json({ error: "Tracking error" }, { status: 500 });
  }
}
