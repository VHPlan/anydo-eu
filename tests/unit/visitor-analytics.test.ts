import { afterEach, describe, expect, it } from "vitest";
import {
  buildAnalyticsSummary,
  extractGeoFromHeaders,
  isBotUserAgent,
  parseUserAgent,
  sanitizePath,
  sanitizeReferrer,
  type VisitorSession,
} from "@/lib/visitor-analytics";
import {
  createAdminSessionToken,
  verifyAdminPassword,
  verifyAdminSessionToken,
} from "@/lib/admin-auth";

describe("visitor-analytics utilities", () => {
  it("detects bots and parses regular browsers", () => {
    expect(isBotUserAgent("Googlebot/2.1 (+http://www.google.com/bot.html)")).toBe(true);
    expect(
      isBotUserAgent(
        "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/126.0.0.0 Safari/537.36",
      ),
    ).toBe(false);

    expect(
      parseUserAgent(
        "Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 Version/17.0 Mobile/15E148 Safari/604.1",
      ),
    ).toEqual({
      device: "Mobile",
      browser: "Safari",
      os: "iOS",
    });
  });

  it("extracts country and city from Vercel / Cloudflare headers", () => {
    const headers = new Headers({
      "x-vercel-ip-country": "ro",
      "x-vercel-ip-city": "Bucharest%20Center",
    });
    expect(extractGeoFromHeaders(headers)).toEqual({
      country: "RO",
      city: "Bucharest Center",
    });
  });

  it("sanitizes paths and referrers", () => {
    expect(sanitizePath("/ro/request?utm_source=ig#form")).toBe("/ro/request");
    expect(sanitizeReferrer("https://www.google.com/search?q=anydo", "anydo.eu")).toBe("google.com");
    expect(sanitizeReferrer("https://anydo.eu/en", "anydo.eu")).toBeNull();
  });

  it("aggregates country stats and average duration accurately", () => {
    const now = 1_700_000_000_000;
    const sessions: VisitorSession[] = [
      {
        id: "sess_1",
        startedAt: now - 30_000,
        lastSeenAt: now - 10_000,
        durationSeconds: 120,
        country: "RO",
        city: "Bucharest",
        path: "/ro",
        pages: ["/ro", "/ro/request"],
        referrer: "google.com",
        device: "Desktop",
        browser: "Chrome",
        os: "Windows",
      },
      {
        id: "sess_2",
        startedAt: now - 600_000,
        lastSeenAt: now - 500_000,
        durationSeconds: 60,
        country: "DE",
        city: "Berlin",
        path: "/de",
        pages: ["/de"],
        referrer: null,
        device: "Mobile",
        browser: "Safari",
        os: "iOS",
      },
    ];

    const summary = buildAnalyticsSummary(sessions, "24h", "local", now);
    expect(summary.totalVisits).toBe(2);
    expect(summary.activeNow).toBe(1);
    expect(summary.avgDurationSeconds).toBe(90);
    expect(summary.uniqueCountries).toBe(2);
    expect(summary.countries.map((c) => c.country).sort()).toEqual(["DE", "RO"]);
  });
});

describe("admin-auth tokens", () => {
  afterEach(() => {
    delete process.env.ADMIN_ANALYTICS_PASSWORD;
  });

  it("verifies passwords and signs/validates session tokens", () => {
    process.env.ADMIN_ANALYTICS_PASSWORD = "super-secret-password";
    expect(verifyAdminPassword("super-secret-password")).toBe(true);
    expect(verifyAdminPassword("wrong")).toBe(false);

    const now = 1_700_000_000_000;
    const token = createAdminSessionToken(now);
    expect(verifyAdminSessionToken(token, now + 1000)).toBe(true);
    expect(verifyAdminSessionToken(`${token}tampered`, now + 1000)).toBe(false);
  });
});
