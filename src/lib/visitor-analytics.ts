import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";

export type DeviceType = "Desktop" | "Mobile" | "Tablet";

export interface VisitorSession {
  id: string;
  startedAt: number;
  lastSeenAt: number;
  durationSeconds: number;
  country: string;
  city: string | null;
  path: string;
  pages: string[];
  referrer: string | null;
  device: DeviceType;
  browser: string;
  os: string;
}

export interface TrackEventInput {
  id: string;
  path: string;
  referrer: string | null;
  durationSeconds: number;
  country: string;
  city: string | null;
  device: DeviceType;
  browser: string;
  os: string;
  nowMs?: number;
}

export type AnalyticsRange = "24h" | "7d" | "30d" | "all";
export type StorageMode = "upstash" | "local" | "memory";

export interface CountrySummary {
  country: string;
  visits: number;
  percentage: number;
  avgDurationSeconds: number;
}

export interface PageSummary {
  path: string;
  views: number;
}

export interface TimelineBucket {
  label: string;
  visits: number;
  avgDurationSeconds: number;
}

export interface BreakdownItem {
  name: string;
  visits: number;
  percentage: number;
}

export interface AnalyticsSummary {
  storageMode: StorageMode;
  range: AnalyticsRange;
  generatedAt: number;
  totalVisits: number;
  activeNow: number;
  avgDurationSeconds: number;
  totalDurationSeconds: number;
  avgPagesPerSession: number;
  uniqueCountries: number;
  timeline: TimelineBucket[];
  countries: CountrySummary[];
  devices: BreakdownItem[];
  browsers: BreakdownItem[];
  referrers: BreakdownItem[];
  topPages: PageSummary[];
  sessions: VisitorSession[];
}

const REDIS_INDEX_KEY = "anydo:visits:index";
const REDIS_DATA_KEY = "anydo:visits:data";
const MAX_STORED_SESSIONS = 2000;
const LOCAL_DATA_FILE = path.join(process.cwd(), ".data", "visitors.json");

// Fallback in-memory store if running in a read-only serverless environment without Upstash configured
const memorySessions = new Map<string, VisitorSession>();

function getUpstashCredentials(): { url: string; token: string } | null {
  const url = (
    process.env.UPSTASH_REDIS_REST_URL ??
    process.env.KV_REST_API_URL ??
    ""
  )
    .trim()
    .replace(/\/$/, "");
  const token = (
    process.env.UPSTASH_REDIS_REST_TOKEN ??
    process.env.KV_REST_API_TOKEN ??
    ""
  ).trim();

  if (!url || !token) return null;
  return { url, token };
}

export function getStorageMode(): StorageMode {
  if (getUpstashCredentials()) return "upstash";
  if (process.env.VERCEL) return "memory";
  return "local";
}

export function isBotUserAgent(userAgent: string): boolean {
  if (!userAgent) return true;
  return /bot|crawl|spider|slurp|mediapartners|facebookexternalhit|lighthouse|headless|playwright|puppeteer|vercel-screenshot|uptime|pingdom|curl|wget/i.test(
    userAgent,
  );
}

export function parseUserAgent(userAgent: string): {
  device: DeviceType;
  browser: string;
  os: string;
} {
  const ua = userAgent || "";

  let device: DeviceType = "Desktop";
  if (/ipad|tablet|playbook|silk|(android(?!.*mobi))/i.test(ua)) {
    device = "Tablet";
  } else if (/mobile|iphone|ipod|android.*mobi|blackberry|iemobile|opera mini/i.test(ua)) {
    device = "Mobile";
  }

  let browser = "Other";
  if (/edg\//i.test(ua)) browser = "Edge";
  else if (/opr\/|opera/i.test(ua)) browser = "Opera";
  else if (/chrome|crios/i.test(ua) && !/edg\//i.test(ua)) browser = "Chrome";
  else if (/firefox|fxios/i.test(ua)) browser = "Firefox";
  else if (/safari/i.test(ua) && !/chrome|crios/i.test(ua)) browser = "Safari";

  let os = "Other";
  if (/iphone|ipad|ipod/i.test(ua)) os = "iOS";
  else if (/android/i.test(ua)) os = "Android";
  else if (/windows/i.test(ua)) os = "Windows";
  else if (/mac os x|macintosh/i.test(ua)) os = "macOS";
  else if (/linux/i.test(ua)) os = "Linux";

  return { device, browser, os };
}

export function sanitizePath(rawPath: string): string {
  const trimmed = (rawPath || "/").trim();
  const clean = trimmed.split("?")[0]?.split("#")[0] || "/";
  return clean.startsWith("/") ? clean.slice(0, 180) : `/${clean.slice(0, 179)}`;
}

export function sanitizeReferrer(rawReferrer: string | null | undefined, siteHost?: string): string | null {
  if (!rawReferrer) return null;
  try {
    const parsed = new URL(rawReferrer);
    if (siteHost && parsed.hostname.toLowerCase() === siteHost.toLowerCase()) {
      return null;
    }
    return parsed.hostname.replace(/^www\./i, "").slice(0, 120) || null;
  } catch {
    return null;
  }
}

export function decodeGeoHeader(value: string | null): string | null {
  if (!value) return null;
  try {
    return decodeURIComponent(value).trim().slice(0, 80) || null;
  } catch {
    return value.trim().slice(0, 80) || null;
  }
}

export function extractGeoFromHeaders(headers: Headers): {
  country: string;
  city: string | null;
} {
  const rawCountry =
    headers.get("x-vercel-ip-country") ??
    headers.get("cf-ipcountry") ??
    headers.get("x-country-code") ??
    "";
  const country = /^[A-Za-z]{2}$/.test(rawCountry.trim())
    ? rawCountry.trim().toUpperCase()
    : "UNKNOWN";

  const city = decodeGeoHeader(
    headers.get("x-vercel-ip-city") ?? headers.get("cf-ipcity") ?? null,
  );

  return { country, city };
}

function mergeSession(existing: VisitorSession | null, input: TrackEventInput): VisitorSession {
  const now = input.nowMs ?? Date.now();
  const safeDuration = Math.max(0, Math.min(86400, Math.round(input.durationSeconds || 0)));
  const cleanPath = sanitizePath(input.path);

  if (!existing) {
    return {
      id: input.id,
      startedAt: now,
      lastSeenAt: now,
      durationSeconds: safeDuration,
      country: input.country,
      city: input.city,
      path: cleanPath,
      pages: [cleanPath],
      referrer: input.referrer,
      device: input.device,
      browser: input.browser,
      os: input.os,
    };
  }

  const pages = existing.pages.includes(cleanPath)
    ? existing.pages
    : [...existing.pages, cleanPath].slice(0, 20);

  return {
    ...existing,
    lastSeenAt: Math.max(existing.lastSeenAt, now),
    durationSeconds: Math.max(existing.durationSeconds, safeDuration),
    country: existing.country === "UNKNOWN" ? input.country : existing.country,
    city: existing.city ?? input.city,
    pages,
    referrer: existing.referrer ?? input.referrer,
  };
}

async function upstashPipeline(
  creds: { url: string; token: string },
  commands: unknown[][],
): Promise<Array<{ result: unknown; error?: string }>> {
  const response = await fetch(`${creds.url}/pipeline`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${creds.token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(commands),
    cache: "no-store",
  });

  if (!response.ok) {
    throw new Error(`Upstash pipeline failed with HTTP ${response.status}`);
  }

  return (await response.json()) as Array<{ result: unknown; error?: string }>;
}

async function readLocalSessions(): Promise<VisitorSession[]> {
  try {
    const raw = await readFile(LOCAL_DATA_FILE, "utf8");
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as VisitorSession[]) : [];
  } catch {
    return [];
  }
}

async function writeLocalSessions(sessions: VisitorSession[]): Promise<void> {
  await mkdir(path.dirname(LOCAL_DATA_FILE), { recursive: true });
  const trimmed = sessions
    .sort((a, b) => b.startedAt - a.startedAt)
    .slice(0, MAX_STORED_SESSIONS);
  await writeFile(LOCAL_DATA_FILE, JSON.stringify(trimmed, null, 2), "utf8");
}

export async function recordVisitorEvent(input: TrackEventInput): Promise<VisitorSession> {
  const creds = getUpstashCredentials();

  if (creds) {
    const existingRes = await upstashPipeline(creds, [
      ["HGET", REDIS_DATA_KEY, input.id],
    ]);
    let existing: VisitorSession | null = null;
    const rawExisting = existingRes[0]?.result;
    if (typeof rawExisting === "string" && rawExisting) {
      try {
        existing = JSON.parse(rawExisting) as VisitorSession;
      } catch {
        existing = null;
      }
    }

    const updated = mergeSession(existing, input);

    await upstashPipeline(creds, [
      ["HSET", REDIS_DATA_KEY, updated.id, JSON.stringify(updated)],
      ["ZADD", REDIS_INDEX_KEY, updated.startedAt, updated.id],
      ["ZREMRANGEBYRANK", REDIS_INDEX_KEY, 0, -(MAX_STORED_SESSIONS + 1)],
    ]);

    return updated;
  }

  if (getStorageMode() === "memory") {
    const existing = memorySessions.get(input.id) ?? null;
    const updated = mergeSession(existing, input);
    memorySessions.set(updated.id, updated);
    if (memorySessions.size > MAX_STORED_SESSIONS) {
      const oldestKey = memorySessions.keys().next().value;
      if (oldestKey) memorySessions.delete(oldestKey);
    }
    return updated;
  }

  const sessions = await readLocalSessions();
  const idx = sessions.findIndex((s) => s.id === input.id);
  const existing = idx >= 0 ? (sessions[idx] ?? null) : null;
  const updated = mergeSession(existing, input);

  if (idx >= 0) {
    sessions[idx] = updated;
  } else {
    sessions.unshift(updated);
  }

  await writeLocalSessions(sessions);
  return updated;
}

export async function listVisitorSessions(limit = 500): Promise<{
  storageMode: StorageMode;
  sessions: VisitorSession[];
}> {
  const creds = getUpstashCredentials();

  if (creds) {
    const idsRes = await upstashPipeline(creds, [
      ["ZREVRANGE", REDIS_INDEX_KEY, 0, Math.max(0, limit - 1)],
    ]);
    const ids = Array.isArray(idsRes[0]?.result)
      ? (idsRes[0].result as string[])
      : [];

    if (ids.length === 0) {
      return { storageMode: "upstash", sessions: [] };
    }

    const dataRes = await upstashPipeline(creds, [
      ["HMGET", REDIS_DATA_KEY, ...ids],
    ]);
    const rawRows = Array.isArray(dataRes[0]?.result)
      ? (dataRes[0].result as Array<string | null>)
      : [];

    const sessions: VisitorSession[] = [];
    for (const row of rawRows) {
      if (typeof row === "string" && row) {
        try {
          sessions.push(JSON.parse(row) as VisitorSession);
        } catch {
          // Skip malformed entries
        }
      }
    }

    return {
      storageMode: "upstash",
      sessions: sessions.sort((a, b) => b.startedAt - a.startedAt),
    };
  }

  if (getStorageMode() === "memory") {
    const sessions = Array.from(memorySessions.values())
      .sort((a, b) => b.startedAt - a.startedAt)
      .slice(0, limit);
    return { storageMode: "memory", sessions };
  }

  const sessions = (await readLocalSessions())
    .sort((a, b) => b.startedAt - a.startedAt)
    .slice(0, limit);
  return { storageMode: "local", sessions };
}

export function buildAnalyticsSummary(
  allSessions: VisitorSession[],
  range: AnalyticsRange,
  storageMode: StorageMode,
  nowMs = Date.now(),
): AnalyticsSummary {
  const rangeMsMap: Record<AnalyticsRange, number | null> = {
    "24h": 24 * 60 * 60 * 1000,
    "7d": 7 * 24 * 60 * 60 * 1000,
    "30d": 30 * 24 * 60 * 60 * 1000,
    all: null,
  };

  const windowMs = rangeMsMap[range];
  const filtered = windowMs
    ? allSessions.filter((s) => nowMs - s.startedAt <= windowMs)
    : allSessions;

  const totalVisits = filtered.length;
  const activeNow = allSessions.filter((s) => nowMs - s.lastSeenAt <= 2 * 60 * 1000).length;
  const totalDurationSeconds = filtered.reduce((acc, s) => acc + s.durationSeconds, 0);
  const avgDurationSeconds = totalVisits > 0 ? Math.round(totalDurationSeconds / totalVisits) : 0;

  const countryMap = new Map<string, { visits: number; totalDuration: number }>();
  const pageMap = new Map<string, number>();
  const deviceMap = new Map<string, number>();
  const browserMap = new Map<string, number>();
  const referrerMap = new Map<string, number>();
  let totalPagesSum = 0;

  for (const session of filtered) {
    const entry = countryMap.get(session.country) ?? { visits: 0, totalDuration: 0 };
    entry.visits += 1;
    entry.totalDuration += session.durationSeconds;
    countryMap.set(session.country, entry);

    const uniquePages = session.pages.length > 0 ? session.pages : [session.path];
    totalPagesSum += uniquePages.length;
    for (const p of uniquePages) {
      pageMap.set(p, (pageMap.get(p) ?? 0) + 1);
    }

    deviceMap.set(session.device, (deviceMap.get(session.device) ?? 0) + 1);
    browserMap.set(session.browser, (browserMap.get(session.browser) ?? 0) + 1);
    const refKey = session.referrer ?? "Direct";
    referrerMap.set(refKey, (referrerMap.get(refKey) ?? 0) + 1);
  }

  const toBreakdown = (map: Map<string, number>, maxItems = 8): BreakdownItem[] =>
    Array.from(map.entries())
      .map(([name, visits]) => ({
        name,
        visits,
        percentage: totalVisits > 0 ? Math.round((visits / totalVisits) * 100) : 0,
      }))
      .sort((a, b) => b.visits - a.visits)
      .slice(0, maxItems);

  const buildTimeline = (): TimelineBucket[] => {
    const hourMs = 60 * 60 * 1000;
    const dayMs = 24 * hourMs;
    const bucketCount = range === "24h" ? 24 : range === "7d" ? 7 : range === "30d" ? 30 : 14;
    const stepMs = range === "24h" ? hourMs : dayMs;
    const endAligned =
      range === "24h"
        ? Math.floor(nowMs / hourMs) * hourMs + hourMs
        : Math.floor(nowMs / dayMs) * dayMs + dayMs;
    const startAligned = endAligned - bucketCount * stepMs;

    const buckets: Array<{ label: string; visits: number; totalDuration: number }> = [];
    for (let i = 0; i < bucketCount; i++) {
      const bucketStart = startAligned + i * stepMs;
      const d = new Date(bucketStart);
      const label =
        range === "24h"
          ? `${String(d.getUTCHours()).padStart(2, "0")}:00`
          : `${String(d.getUTCDate()).padStart(2, "0")}.${String(d.getUTCMonth() + 1).padStart(2, "0")}`;
      buckets.push({ label, visits: 0, totalDuration: 0 });
    }

    for (const s of filtered) {
      const idx = Math.floor((s.startedAt - startAligned) / stepMs);
      if (idx >= 0 && idx < bucketCount) {
        const target = buckets[idx];
        if (target) {
          target.visits += 1;
          target.totalDuration += s.durationSeconds;
        }
      }
    }

    return buckets.map((b) => ({
      label: b.label,
      visits: b.visits,
      avgDurationSeconds: b.visits > 0 ? Math.round(b.totalDuration / b.visits) : 0,
    }));
  };

  const countries: CountrySummary[] = Array.from(countryMap.entries())
    .map(([country, data]) => ({
      country,
      visits: data.visits,
      percentage: totalVisits > 0 ? Math.round((data.visits / totalVisits) * 100) : 0,
      avgDurationSeconds: Math.round(data.totalDuration / data.visits),
    }))
    .sort((a, b) => b.visits - a.visits);

  const topPages: PageSummary[] = Array.from(pageMap.entries())
    .map(([pagePath, views]) => ({ path: pagePath, views }))
    .sort((a, b) => b.views - a.views)
    .slice(0, 10);

  return {
    storageMode,
    range,
    generatedAt: nowMs,
    totalVisits,
    activeNow,
    avgDurationSeconds,
    totalDurationSeconds,
    avgPagesPerSession: totalVisits > 0 ? Number((totalPagesSum / totalVisits).toFixed(1)) : 0,
    uniqueCountries: countries.filter((c) => c.country !== "UNKNOWN").length,
    timeline: buildTimeline(),
    countries,
    devices: toBreakdown(deviceMap, 4),
    browsers: toBreakdown(browserMap, 6),
    referrers: toBreakdown(referrerMap, 8),
    topPages,
    sessions: filtered,
  };
}
