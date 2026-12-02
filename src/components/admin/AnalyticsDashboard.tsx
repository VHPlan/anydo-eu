"use client";

import { useCallback, useEffect, useMemo, useState, type FormEvent } from "react";
import Link from "next/link";
import {
  Activity,
  ArrowLeft,
  BarChart3,
  Briefcase,
  Clock,
  Download,
  Eye,
  EyeOff,
  Globe,
  Inbox,
  Laptop,
  Layers,
  Lock,
  LogOut,
  Radio,
  RefreshCw,
  Search,
  Smartphone,
  Tablet,
  TrendingUp,
  UserCheck,
  Users,
  X,
} from "lucide-react";
import type { AppLocale } from "@/config/site";
import { getPanelTranslations, toDateLocale, type PanelTranslations } from "@/lib/panel-i18n";
import { InquiriesPanel, ProjectsPanel, UsersPanel } from "./StudioPanel";
import type {
  AnalyticsRange,
  AnalyticsSummary,
  DeviceType,
  TimelineBucket,
} from "@/lib/visitor-analytics";

interface AnalyticsDashboardProps {
  initialAuthenticated: boolean;
  passwordConfigured: boolean;
  initialData: AnalyticsSummary | null;
  locale: AppLocale;
}

const RANGE_KEYS: AnalyticsRange[] = ["24h", "7d", "30d", "all"];

function formatDuration(totalSeconds: number): string {
  const sec = Math.max(0, Math.round(totalSeconds));
  if (sec < 60) return `${sec}s`;
  const minutes = Math.floor(sec / 60);
  const remSec = sec % 60;
  if (minutes < 60) {
    return remSec > 0 ? `${minutes}m ${remSec}s` : `${minutes}m`;
  }
  const hours = Math.floor(minutes / 60);
  const remMin = minutes % 60;
  return `${hours}h ${remMin}m`;
}

function formatRelativeTime(
  timestampMs: number,
  referenceNowMs: number,
  t: PanelTranslations["admin"],
): string {
  const diffSec = Math.max(0, Math.floor((referenceNowMs - timestampMs) / 1000));
  if (diffSec < 60) return t.justNow;
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) return t.agoMin(diffMin);
  const diffHours = Math.floor(diffMin / 60);
  if (diffHours < 24) return t.agoHours(diffHours);
  const diffDays = Math.floor(diffHours / 24);
  return t.agoDays(diffDays);
}

function countryCodeToFlag(code: string): string {
  if (!/^[A-Z]{2}$/.test(code)) return "🌐";
  const offset = 127397;
  return String.fromCodePoint(code.charCodeAt(0) + offset, code.charCodeAt(1) + offset);
}

function formatDateTime(timestampMs: number, dateLocale: string): string {
  try {
    return new Intl.DateTimeFormat(dateLocale, {
      day: "2-digit",
      month: "short",
      hour: "2-digit",
      minute: "2-digit",
    }).format(new Date(timestampMs));
  } catch {
    return new Date(timestampMs).toISOString().slice(0, 16).replace("T", " ");
  }
}

function DeviceIcon({
  device,
  className = "h-3.5 w-3.5",
}: {
  device: DeviceType;
  className?: string;
}) {
  if (device === "Mobile") return <Smartphone className={className} />;
  if (device === "Tablet") return <Tablet className={className} />;
  return <Laptop className={className} />;
}

function TrafficChart({
  timeline,
  t,
}: {
  timeline: TimelineBucket[];
  t: PanelTranslations["admin"];
}) {
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);

  if (timeline.length === 0) {
    return (
      <div className="flex h-48 items-center justify-center text-sm text-[#71717A]">
        {t.chartEmpty}
      </div>
    );
  }

  const maxVisits = Math.max(1, ...timeline.map((b) => b.visits));
  const width = 920;
  const height = 180;
  const padX = 12;
  const padTop = 18;
  const padBottom = 10;
  const usableW = width - padX * 2;
  const usableH = height - padTop - padBottom;

  const points = timeline.map((b, i) => {
    const x =
      timeline.length === 1 ? width / 2 : padX + (i / (timeline.length - 1)) * usableW;
    const y = padTop + usableH - (b.visits / maxVisits) * usableH;
    return { x, y, ...b };
  });

  const linePath = points
    .map((p, i) => `${i === 0 ? "M" : "L"} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`)
    .join(" ");

  const first = points[0];
  const last = points[points.length - 1];
  const areaPath =
    first && last
      ? `${linePath} L ${last.x.toFixed(1)} ${(padTop + usableH).toFixed(1)} L ${first.x.toFixed(1)} ${(padTop + usableH).toFixed(1)} Z`
      : "";

  const hovered = hoveredIdx !== null ? points[hoveredIdx] : null;
  const labelStep = timeline.length > 16 ? 4 : timeline.length > 10 ? 2 : 1;

  return (
    <div className="relative">
      <div className="mb-3 flex min-h-[24px] items-center justify-between text-xs">
        {hovered ? (
          <div className="flex flex-wrap items-center gap-3 font-mono">
            <span className="rounded-md border border-white/[0.1] bg-white/[0.04] px-2 py-0.5 text-[#E4E4E7]">
              {hovered.label}
            </span>
            <span className="font-semibold text-[#BEFF46]">
              {hovered.visits} {hovered.visits === 1 ? t.visitSingular : t.visitPlural}
            </span>
            <span className="text-[#A1A1AA]">
              {t.avgShort} {formatDuration(hovered.avgDurationSeconds)}
            </span>
          </div>
        ) : (
          <span className="text-[#71717A]">{t.chartHoverHint}</span>
        )}
        <span className="font-mono text-[11px] text-[#71717A]">Max: {maxVisits}</span>
      </div>

      <div className="relative w-full overflow-hidden rounded-xl border border-white/[0.06] bg-[#07080A] px-2 pt-3 pb-2">
        <svg
          viewBox={`0 0 ${width} ${height}`}
          className="h-44 w-full"
          preserveAspectRatio="none"
          onMouseLeave={() => setHoveredIdx(null)}
        >
          <defs>
            <linearGradient id="anydoAreaGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#BEFF46" stopOpacity="0.32" />
              <stop offset="100%" stopColor="#BEFF46" stopOpacity="0.0" />
            </linearGradient>
          </defs>

          {[0.25, 0.5, 0.75, 1].map((ratio) => {
            const y = padTop + usableH * (1 - ratio);
            return (
              <line
                key={ratio}
                x1={padX}
                y1={y}
                x2={width - padX}
                y2={y}
                stroke="rgba(255,255,255,0.06)"
                strokeDasharray="3 4"
              />
            );
          })}

          {areaPath && <path d={areaPath} fill="url(#anydoAreaGrad)" />}
          {linePath && (
            <path
              d={linePath}
              fill="none"
              stroke="#BEFF46"
              strokeWidth="2.2"
              strokeLinejoin="round"
              strokeLinecap="round"
            />
          )}

          {hovered && (
            <line
              x1={hovered.x}
              y1={padTop}
              x2={hovered.x}
              y2={padTop + usableH}
              stroke="rgba(190,255,70,0.4)"
              strokeDasharray="3 3"
            />
          )}

          {points.map((p, idx) => {
            const isHovered = hoveredIdx === idx;
            const colW = usableW / Math.max(1, points.length);
            return (
              <g key={`${p.label}-${idx}`}>
                {(p.visits > 0 || isHovered) && (
                  <circle
                    cx={p.x}
                    cy={p.y}
                    r={isHovered ? 5 : 3}
                    fill={isHovered ? "#FFFFFF" : "#BEFF46"}
                    stroke="#050608"
                    strokeWidth="1.5"
                  />
                )}
                <rect
                  x={Math.max(0, p.x - colW / 2)}
                  y={0}
                  width={Math.max(12, colW)}
                  height={height}
                  fill="transparent"
                  className="cursor-crosshair"
                  onMouseEnter={() => setHoveredIdx(idx)}
                />
              </g>
            );
          })}
        </svg>

        <div className="mt-1 flex justify-between px-2 font-mono text-[10px] text-[#71717A]">
          {timeline.map((b, idx) =>
            idx % labelStep === 0 || idx === timeline.length - 1 ? (
              <span key={`${b.label}-${idx}`}>{b.label}</span>
            ) : (
              <span key={`${b.label}-${idx}`} className="hidden" />
            ),
          )}
        </div>
      </div>
    </div>
  );
}

export function AnalyticsDashboard({
  initialAuthenticated,
  passwordConfigured,
  initialData,
  locale,
}: AnalyticsDashboardProps) {
  const t = getPanelTranslations(locale).admin;
  const dateLocale = toDateLocale(locale);
  const homeHref = `/${locale}`;

  const [authenticated, setAuthenticated] = useState(initialAuthenticated);
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [authLoading, setAuthLoading] = useState(false);

  const [range, setRange] = useState<AnalyticsRange>(initialData?.range ?? "7d");
  const [data, setData] = useState<AnalyticsSummary | null>(initialData);
  const [loading, setLoading] = useState(false);
  const [fetchError, setFetchError] = useState<string | null>(null);
  const [autoRefresh, setAutoRefresh] = useState(true);

  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCountry, setSelectedCountry] = useState<string | null>(null);
  const [liveOnly, setLiveOnly] = useState(false);
  const [rightPanelTab, setRightPanelTab] = useState<"pages" | "referrers">("pages");
  const [visibleCount, setVisibleCount] = useState(25);
  const [activeTab, setActiveTab] = useState<"analytics" | "projects" | "inquiries" | "users">(
    "analytics",
  );

  const regionNames = useMemo(() => {
    try {
      return new Intl.DisplayNames([locale], { type: "region" });
    } catch {
      return null;
    }
  }, [locale]);

  const getCountryName = useCallback(
    (code: string) => {
      if (code === "UNKNOWN") return t.unknownLocal;
      return regionNames?.of(code) ?? code;
    },
    [regionNames, t.unknownLocal],
  );

  const loadAnalytics = useCallback(
    async (selectedRange: AnalyticsRange, silent = false) => {
      if (!silent) setLoading(true);
      setFetchError(null);
      try {
        const res = await fetch(`/api/admin/analytics?range=${selectedRange}`, {
          cache: "no-store",
        });
        if (res.status === 401) {
          setAuthenticated(false);
          setData(null);
          return;
        }
        if (!res.ok) {
          throw new Error(`HTTP ${res.status}`);
        }
        const json = (await res.json()) as AnalyticsSummary;
        setData(json);
      } catch {
        if (!silent) setFetchError(t.fetchError);
      } finally {
        if (!silent) setLoading(false);
      }
    },
    [t.fetchError],
  );

  useEffect(() => {
    if (!authenticated) return;
    document.cookie = "anydo_admin_ui=1; path=/; max-age=604800; samesite=lax";
  }, [authenticated]);

  useEffect(() => {
    if (!authenticated || !autoRefresh) return;
    const id = window.setInterval(() => {
      if (document.visibilityState === "visible") {
        void loadAnalytics(range, true);
      }
    }, 15_000);
    return () => window.clearInterval(id);
  }, [authenticated, autoRefresh, range, loadAnalytics]);

  const handleLogin = async (e: FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    setAuthLoading(true);
    try {
      const res = await fetch("/api/admin/auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });

      if (res.status === 503) {
        setAuthError(t.passwordNotConfigured);
        return;
      }

      if (!res.ok) {
        setAuthError(t.invalidPassword);
        return;
      }

      setPassword("");
      setAuthenticated(true);
      await loadAnalytics(range);
    } catch {
      setAuthError(t.networkError);
    } finally {
      setAuthLoading(false);
    }
  };

  const handleLogout = async () => {
    await fetch("/api/admin/auth", { method: "DELETE" });
    setAuthenticated(false);
    setData(null);
  };

  const handleRangeChange = async (nextRange: AnalyticsRange) => {
    setRange(nextRange);
    setVisibleCount(25);
    await loadAnalytics(nextRange);
  };

  const referenceNowMs = data?.generatedAt ?? 0;

  const filteredSessions = useMemo(() => {
    if (!data) return [];
    const q = searchQuery.trim().toLowerCase();
    return data.sessions.filter((s) => {
      if (selectedCountry && s.country !== selectedCountry) return false;
      if (liveOnly && referenceNowMs - s.lastSeenAt > 2 * 60 * 1000) return false;
      if (!q) return true;
      const countryName = getCountryName(s.country).toLowerCase();
      return (
        countryName.includes(q) ||
        s.country.toLowerCase().includes(q) ||
        (s.city?.toLowerCase().includes(q) ?? false) ||
        s.path.toLowerCase().includes(q) ||
        s.pages.some((p) => p.toLowerCase().includes(q)) ||
        s.browser.toLowerCase().includes(q) ||
        s.os.toLowerCase().includes(q) ||
        (s.referrer?.toLowerCase().includes(q) ?? "direct".includes(q))
      );
    });
  }, [data, searchQuery, selectedCountry, liveOnly, referenceNowMs, getCountryName]);

  const handleExportCsv = () => {
    if (filteredSessions.length === 0) return;
    const headers = [
      "Date",
      "Country",
      "City",
      "Duration (sec)",
      "Duration",
      "Pages",
      "Device",
      "Browser",
      "OS",
      "Source",
    ];
    const escapeCell = (val: string) => `"${val.replace(/"/g, '""')}"`;
    const rows = filteredSessions.map((s) => [
      new Date(s.startedAt).toISOString(),
      getCountryName(s.country),
      s.city ?? "",
      String(s.durationSeconds),
      formatDuration(s.durationSeconds),
      (s.pages.length > 0 ? s.pages : [s.path]).join(" | "),
      s.device,
      s.browser,
      s.os,
      s.referrer ?? "Direct",
    ]);
    const csv = [headers, ...rows].map((r) => r.map(escapeCell).join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `anydo-visitors-${range}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  if (!authenticated) {
    return (
      <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#050608] px-4 py-12">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-[-180px] left-1/2 h-[420px] w-[680px] -translate-x-1/2 rounded-full bg-[#BEFF46]/[0.07] blur-[120px]"
        />

        <div className="relative w-full max-w-md overflow-hidden rounded-2xl border border-white/[0.1] bg-[#0B0D11]/95 p-8 shadow-[0_24px_64px_-16px_rgba(0,0,0,0.9)] backdrop-blur-xl">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-12 top-0 h-px bg-gradient-to-r from-transparent via-[#BEFF46]/60 to-transparent"
          />

          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-[#BEFF46]/25 bg-[#BEFF46]/[0.08] text-[#BEFF46]">
              <Lock className="h-5 w-5" />
            </div>
            <div>
              <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-[#BEFF46]">
                {t.commandCenter}
              </p>
              <h1 className="font-display text-xl font-bold tracking-tight text-[#F5F5F5]">
                {t.visitorAnalytics}
              </h1>
            </div>
          </div>

          {!passwordConfigured && (
            <div className="mt-5 rounded-xl border border-amber-500/30 bg-amber-500/10 p-3.5 text-xs leading-relaxed text-amber-200">
              {t.passwordMissing}
            </div>
          )}

          <form onSubmit={handleLogin} className="mt-6 space-y-4">
            <div>
              <label
                htmlFor="admin-password"
                className="mb-1.5 block text-xs font-medium text-[#A1A1AA]"
              >
                {t.adminPasswordLabel}
              </label>
              <div className="relative">
                <input
                  id="admin-password"
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••••••"
                  autoComplete="current-password"
                  required
                  className="w-full rounded-xl border border-white/[0.1] bg-[#050608] py-3 pr-11 pl-3.5 text-sm text-[#F5F5F5] placeholder-[#52525B] transition-colors focus:border-[#BEFF46]/70 focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? t.hidePassword : t.showPassword}
                  className="absolute top-1/2 right-3 -translate-y-1/2 cursor-pointer text-[#71717A] transition-colors hover:text-[#F5F5F5]"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            {authError && (
              <p
                className="rounded-lg border border-red-500/25 bg-red-500/10 px-3 py-2 text-xs font-medium text-red-300"
                role="alert"
              >
                {authError}
              </p>
            )}

            <button
              type="submit"
              disabled={authLoading}
              className="w-full cursor-pointer rounded-xl bg-[#BEFF46] px-4 py-3 text-sm font-semibold text-[#050608] shadow-[0_0_28px_-6px_rgba(190,255,70,0.5)] transition-all hover:bg-[#D0FF78] disabled:opacity-50"
            >
              {authLoading ? t.authenticating : t.openDashboard}
            </button>
          </form>

          <div className="mt-6 border-t border-white/[0.08] pt-4 text-center">
            <Link
              href={homeHref}
              className="inline-flex items-center gap-1.5 text-xs text-[#A1A1AA] transition-colors hover:text-[#F5F5F5]"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              {t.backToSite}
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const topCountry = data?.countries[0];
  const displayedSessions = filteredSessions.slice(0, visibleCount);

  return (
    <div className="relative min-h-screen bg-[#050608] text-[#F5F5F5]">
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-x-0 top-0 h-[360px] bg-[radial-gradient(ellipse_60%_50%_at_50%_-10%,rgba(190,255,70,0.08),transparent)]"
      />

      <header className="sticky top-0 z-30 border-b border-white/[0.08] bg-[#07090C]/85 backdrop-blur-xl">
        <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-3 px-4 py-3.5 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <Link
              href={homeHref}
              className="font-display text-xl font-bold tracking-[-0.04em] text-[#F5F5F5] transition-opacity hover:opacity-85"
            >
              any<span className="text-[#BEFF46]">do.</span>
            </Link>
            <span className="h-4 w-px bg-white/[0.12]" />
            <div className="flex items-center gap-2">
              <span className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#A1A1AA]">
                Analytics
              </span>
              {data && (
                <span
                  className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 font-mono text-[10px] font-medium ${
                    data.storageMode === "upstash"
                      ? "border-[#BEFF46]/30 bg-[#BEFF46]/10 text-[#BEFF46]"
                      : data.storageMode === "local"
                        ? "border-sky-500/30 bg-sky-500/10 text-sky-300"
                        : "border-amber-500/30 bg-amber-500/10 text-amber-300"
                  }`}
                >
                  <span
                    className={`h-1.5 w-1.5 rounded-full ${
                      data.storageMode === "upstash"
                        ? "bg-[#BEFF46]"
                        : data.storageMode === "local"
                          ? "bg-sky-400"
                          : "bg-amber-400"
                    }`}
                  />
                  {data.storageMode === "upstash"
                    ? "Upstash Redis"
                    : data.storageMode === "local"
                      ? "Local Dev"
                      : "Memory"}
                </span>
              )}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="flex rounded-xl border border-white/[0.08] bg-[#0D0F13] p-1">
              {RANGE_KEYS.map((key) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => handleRangeChange(key)}
                  className={`cursor-pointer rounded-lg px-2.5 py-1 text-xs font-medium transition-all ${
                    range === key
                      ? "bg-[#BEFF46] text-[#050608] shadow-[0_0_14px_-2px_rgba(190,255,70,0.5)]"
                      : "text-[#A1A1AA] hover:text-[#F5F5F5]"
                  }`}
                >
                  {t.ranges[key]}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={() => setAutoRefresh((prev) => !prev)}
              title={t.liveAutoRefreshTitle}
              className={`inline-flex cursor-pointer items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-medium transition-all ${
                autoRefresh
                  ? "border-[#BEFF46]/35 bg-[#BEFF46]/10 text-[#BEFF46]"
                  : "border-white/[0.08] bg-[#0D0F13] text-[#A1A1AA] hover:text-[#F5F5F5]"
              }`}
            >
              <Radio className={`h-3.5 w-3.5 ${autoRefresh ? "animate-pulse" : ""}`} />
              <span className="hidden sm:inline">Live 15s</span>
            </button>

            <button
              type="button"
              onClick={() => loadAnalytics(range)}
              disabled={loading}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-white/[0.08] bg-[#0D0F13] px-3 py-1.5 text-xs font-medium text-[#F5F5F5] transition-colors hover:border-white/[0.2] disabled:opacity-50"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} />
              <span className="hidden sm:inline">{t.refresh}</span>
            </button>

            <button
              type="button"
              onClick={handleExportCsv}
              disabled={filteredSessions.length === 0}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-white/[0.08] bg-[#0D0F13] px-3 py-1.5 text-xs font-medium text-[#E4E4E7] transition-colors hover:border-[#BEFF46]/40 hover:text-[#BEFF46] disabled:opacity-40"
            >
              <Download className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">CSV</span>
            </button>

            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-white/[0.08] bg-[#0D0F13] px-3 py-1.5 text-xs font-medium text-[#A1A1AA] transition-colors hover:border-red-500/40 hover:text-red-300"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">{t.logout}</span>
            </button>
          </div>
        </div>
      </header>

      <main className="relative mx-auto max-w-[1440px] space-y-6 px-4 py-7 sm:px-6 lg:px-8">
        <nav
          aria-label="Admin sections"
          className="flex flex-wrap items-center gap-2 rounded-2xl border border-white/[0.08] bg-[#0B0D11]/90 p-1.5"
        >
          {(
            [
              { id: "analytics", label: t.tabAnalytics, icon: BarChart3 },
              { id: "projects", label: t.tabProjects, icon: Briefcase },
              { id: "inquiries", label: t.tabInquiries, icon: Inbox },
              { id: "users", label: t.tabUsers, icon: UserCheck },
            ] as const
          ).map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`inline-flex cursor-pointer items-center gap-2 rounded-xl px-4 py-2 text-xs font-semibold transition-all ${
                  isActive
                    ? "bg-[#BEFF46] text-[#050608] shadow-[0_0_18px_-4px_rgba(190,255,70,0.5)]"
                    : "text-[#A1A1AA] hover:bg-white/[0.05] hover:text-[#F5F5F5]"
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </nav>

        {activeTab === "projects" ? (
          <ProjectsPanel locale={locale} />
        ) : activeTab === "inquiries" ? (
          <InquiriesPanel locale={locale} onConverted={() => setActiveTab("projects")} />
        ) : activeTab === "users" ? (
          <UsersPanel locale={locale} />
        ) : (
          <>
            {data?.storageMode === "memory" && (
              <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 p-4 text-xs leading-relaxed text-amber-200">
                <strong>{t.memoryWarningTitle}</strong> {t.memoryWarningBody}
              </div>
            )}

            {fetchError && (
              <div className="rounded-xl border border-red-500/30 bg-red-500/10 p-4 text-xs text-red-300">
                {fetchError}
              </div>
            )}

            <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <div className="relative overflow-hidden rounded-2xl border border-white/[0.08] bg-[#0B0D11]/90 p-5 shadow-lg">
                <div className="pointer-events-none absolute inset-x-6 top-0 h-px bg-gradient-to-r from-transparent via-white/[0.14] to-transparent" />
                <div className="flex items-center justify-between">
                  <span className="text-xs font-medium text-[#A1A1AA]">{t.kpiTotalVisits}</span>
                  <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#BEFF46]/20 bg-[#BEFF46]/[0.08] text-[#BEFF46]">
                    <Users className="h-4 w-4" />
                  </div>
                </div>
                <p className="mt-3 font-display text-3xl font-bold tracking-tight text-[#F5F5F5]">
                  {data?.totalVisits ?? 0}
                </p>
                <p className="mt-1.5 font-mono text-[11px] text-[#71717A]">
                  {t.avgShort} {data?.avgPagesPerSession ?? 0} {t.kpiAvgPages}
                </p>
              </div>

              <div className="relative overflow-hidden rounded-2xl border border-white/[0.08] bg-[#0B0D11]/90 p-5 shadow-lg">
                <div className="pointer-events-none absolute inset-x-6 top-0 h-px bg-gradient-to-r from-transparent via-[#BEFF46]/40 to-transparent" />
                <div className="flex items-center justify-between">
                  <span className="text-xs font-medium text-[#A1A1AA]">{t.kpiActiveNow}</span>
                  <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#BEFF46]/20 bg-[#BEFF46]/[0.08] text-[#BEFF46]">
                    <Activity className="h-4 w-4" />
                  </div>
                </div>
                <div className="mt-3 flex items-center gap-2.5">
                  <span className="relative flex h-2.5 w-2.5">
                    {(data?.activeNow ?? 0) > 0 && (
                      <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#BEFF46] opacity-75" />
                    )}
                    <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-[#BEFF46]" />
                  </span>
                  <p className="font-display text-3xl font-bold tracking-tight text-[#F5F5F5]">
                    {data?.activeNow ?? 0}
                  </p>
                </div>
                <p className="mt-1.5 font-mono text-[11px] text-[#71717A]">{t.kpiActiveSub}</p>
              </div>

              <div className="relative overflow-hidden rounded-2xl border border-white/[0.08] bg-[#0B0D11]/90 p-5 shadow-lg">
                <div className="pointer-events-none absolute inset-x-6 top-0 h-px bg-gradient-to-r from-transparent via-white/[0.14] to-transparent" />
                <div className="flex items-center justify-between">
                  <span className="text-xs font-medium text-[#A1A1AA]">{t.kpiAvgDuration}</span>
                  <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#BEFF46]/20 bg-[#BEFF46]/[0.08] text-[#BEFF46]">
                    <Clock className="h-4 w-4" />
                  </div>
                </div>
                <p className="mt-3 font-display text-3xl font-bold tracking-tight text-[#F5F5F5]">
                  {formatDuration(data?.avgDurationSeconds ?? 0)}
                </p>
                <p className="mt-1.5 font-mono text-[11px] text-[#71717A]">
                  {t.kpiTotalTime}: {formatDuration(data?.totalDurationSeconds ?? 0)}
                </p>
              </div>

              <div className="relative overflow-hidden rounded-2xl border border-white/[0.08] bg-[#0B0D11]/90 p-5 shadow-lg">
                <div className="pointer-events-none absolute inset-x-6 top-0 h-px bg-gradient-to-r from-transparent via-white/[0.14] to-transparent" />
                <div className="flex items-center justify-between">
                  <span className="text-xs font-medium text-[#A1A1AA]">{t.kpiCountries}</span>
                  <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#BEFF46]/20 bg-[#BEFF46]/[0.08] text-[#BEFF46]">
                    <Globe className="h-4 w-4" />
                  </div>
                </div>
                <p className="mt-3 font-display text-3xl font-bold tracking-tight text-[#F5F5F5]">
                  {data?.uniqueCountries ?? 0}
                </p>
                <p className="mt-1.5 truncate font-mono text-[11px] text-[#71717A]">
                  {topCountry
                    ? `${t.kpiTopPrefix}: ${countryCodeToFlag(topCountry.country)} ${getCountryName(topCountry.country)} (${topCountry.percentage}%)`
                    : t.kpiNoCountries}
                </p>
              </div>
            </section>

            <section className="rounded-2xl border border-white/[0.08] bg-[#0B0D11]/90 p-6 shadow-lg">
              <div className="mb-4 flex items-center justify-between gap-4">
                <div className="flex items-center gap-2.5">
                  <TrendingUp className="h-4 w-4 text-[#BEFF46]" />
                  <h2 className="font-display text-base font-semibold text-[#F5F5F5]">
                    {t.trafficEvolution}
                  </h2>
                </div>
                <span className="font-mono text-[11px] text-[#71717A]">
                  {range === "24h" ? t.byHoursUtc : t.byDays}
                </span>
              </div>
              <TrafficChart timeline={data?.timeline ?? []} t={t} />
            </section>

            <section className="grid grid-cols-1 gap-6 lg:grid-cols-3">
              <div className="rounded-2xl border border-white/[0.08] bg-[#0B0D11]/90 p-6 shadow-lg">
                <div className="flex items-center justify-between">
                  <h2 className="font-display text-base font-semibold text-[#F5F5F5]">
                    {t.visitorsByCountry}
                  </h2>
                  {selectedCountry && (
                    <button
                      type="button"
                      onClick={() => setSelectedCountry(null)}
                      className="inline-flex cursor-pointer items-center gap-1 rounded-md border border-[#BEFF46]/30 bg-[#BEFF46]/10 px-2 py-0.5 font-mono text-[10px] text-[#BEFF46]"
                    >
                      {t.resetFilter} <X className="h-3 w-3" />
                    </button>
                  )}
                </div>
                {!data || data.countries.length === 0 ? (
                  <p className="mt-4 text-sm text-[#71717A]">{t.noVisitsYet}</p>
                ) : (
                  <div className="mt-4 space-y-2.5">
                    {data.countries.slice(0, 8).map((item) => {
                      const isSelected = selectedCountry === item.country;
                      return (
                        <button
                          key={item.country}
                          type="button"
                          onClick={() =>
                            setSelectedCountry((prev) =>
                              prev === item.country ? null : item.country,
                            )
                          }
                          className={`w-full cursor-pointer rounded-xl border p-2.5 text-left transition-all ${
                            isSelected
                              ? "border-[#BEFF46]/50 bg-[#BEFF46]/[0.07]"
                              : "border-white/[0.05] bg-[#07080A] hover:border-white/[0.14]"
                          }`}
                        >
                          <div className="flex items-center justify-between text-xs">
                            <div className="flex items-center gap-2 truncate">
                              <span className="text-base leading-none">
                                {countryCodeToFlag(item.country)}
                              </span>
                              <span className="truncate font-medium text-[#F5F5F5]">
                                {getCountryName(item.country)}
                              </span>
                            </div>
                            <div className="ml-2 flex shrink-0 items-center gap-2.5 font-mono text-[11px]">
                              <span className="text-[#A1A1AA]">
                                {formatDuration(item.avgDurationSeconds)}
                              </span>
                              <span className="font-semibold text-[#BEFF46]">
                                {item.visits} ({item.percentage}%)
                              </span>
                            </div>
                          </div>
                          <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-white/[0.06]">
                            <div
                              className="h-full rounded-full bg-[#BEFF46] transition-all duration-300"
                              style={{ width: `${Math.max(4, item.percentage)}%` }}
                            />
                          </div>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>

              <div className="rounded-2xl border border-white/[0.08] bg-[#0B0D11]/90 p-6 shadow-lg">
                <h2 className="font-display text-base font-semibold text-[#F5F5F5]">
                  {t.devicesAndBrowsers}
                </h2>

                {!data || data.devices.length === 0 ? (
                  <p className="mt-4 text-sm text-[#71717A]">{t.noDataYet}</p>
                ) : (
                  <div className="mt-4 space-y-5">
                    <div>
                      <div className="flex h-2.5 w-full overflow-hidden rounded-full bg-white/[0.06]">
                        {data.devices.map((d, idx) => (
                          <div
                            key={d.name}
                            style={{ width: `${Math.max(4, d.percentage)}%` }}
                            className={
                              idx === 0
                                ? "bg-[#BEFF46]"
                                : idx === 1
                                  ? "bg-sky-400"
                                  : "bg-purple-400"
                            }
                            title={`${d.name}: ${d.percentage}%`}
                          />
                        ))}
                      </div>
                      <div className="mt-3 grid grid-cols-3 gap-2">
                        {data.devices.map((d, idx) => (
                          <div
                            key={d.name}
                            className="rounded-xl border border-white/[0.06] bg-[#07080A] p-2.5"
                          >
                            <div className="flex items-center gap-1.5 text-[11px] text-[#A1A1AA]">
                              <span
                                className={`h-2 w-2 rounded-full ${
                                  idx === 0
                                    ? "bg-[#BEFF46]"
                                    : idx === 1
                                      ? "bg-sky-400"
                                      : "bg-purple-400"
                                }`}
                              />
                              <span>{d.name}</span>
                            </div>
                            <p className="mt-1 font-mono text-sm font-semibold text-[#F5F5F5]">
                              {d.percentage}%
                            </p>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div>
                      <p className="mb-2.5 font-mono text-[11px] uppercase tracking-wider text-[#71717A]">
                        {t.browsersLabel}
                      </p>
                      <div className="space-y-2">
                        {data.browsers.map((b) => (
                          <div
                            key={b.name}
                            className="flex items-center justify-between rounded-lg border border-white/[0.05] bg-[#07080A] px-3 py-2 text-xs"
                          >
                            <span className="text-[#E4E4E7]">{b.name}</span>
                            <span className="font-mono text-[#A1A1AA]">
                              {b.visits} <span className="text-[#BEFF46]">({b.percentage}%)</span>
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                )}
              </div>

              <div className="rounded-2xl border border-white/[0.08] bg-[#0B0D11]/90 p-6 shadow-lg">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <Layers className="h-4 w-4 text-[#BEFF46]" />
                    <h2 className="font-display text-base font-semibold text-[#F5F5F5]">
                      {rightPanelTab === "pages" ? t.visitedPages : t.trafficSources}
                    </h2>
                  </div>
                  <div className="flex rounded-lg border border-white/[0.08] bg-[#07080A] p-0.5 text-[11px]">
                    <button
                      type="button"
                      onClick={() => setRightPanelTab("pages")}
                      className={`cursor-pointer rounded-md px-2 py-0.5 font-medium transition-colors ${
                        rightPanelTab === "pages"
                          ? "bg-[#BEFF46] text-[#050608]"
                          : "text-[#A1A1AA] hover:text-[#F5F5F5]"
                      }`}
                    >
                      {t.tabPages}
                    </button>
                    <button
                      type="button"
                      onClick={() => setRightPanelTab("referrers")}
                      className={`cursor-pointer rounded-md px-2 py-0.5 font-medium transition-colors ${
                        rightPanelTab === "referrers"
                          ? "bg-[#BEFF46] text-[#050608]"
                          : "text-[#A1A1AA] hover:text-[#F5F5F5]"
                      }`}
                    >
                      {t.tabSources}
                    </button>
                  </div>
                </div>

                {rightPanelTab === "pages" ? (
                  !data || data.topPages.length === 0 ? (
                    <p className="mt-4 text-sm text-[#71717A]">{t.noPagesYet}</p>
                  ) : (
                    <ul className="mt-4 space-y-2">
                      {data.topPages.map((page) => (
                        <li
                          key={page.path}
                          className="flex items-center justify-between rounded-lg border border-white/[0.05] bg-[#07080A] px-3 py-2 text-xs"
                        >
                          <span className="truncate font-mono text-[#E4E4E7]">{page.path}</span>
                          <span className="ml-3 shrink-0 font-mono font-semibold text-[#BEFF46]">
                            {page.views}
                          </span>
                        </li>
                      ))}
                    </ul>
                  )
                ) : !data || data.referrers.length === 0 ? (
                  <p className="mt-4 text-sm text-[#71717A]">{t.noSourcesYet}</p>
                ) : (
                  <ul className="mt-4 space-y-2">
                    {data.referrers.map((ref) => (
                      <li
                        key={ref.name}
                        className="flex items-center justify-between rounded-lg border border-white/[0.05] bg-[#07080A] px-3 py-2 text-xs"
                      >
                        <span className="truncate font-mono text-[#E4E4E7]">{ref.name}</span>
                        <span className="ml-3 shrink-0 font-mono text-[#A1A1AA]">
                          {ref.visits} <span className="text-[#BEFF46]">({ref.percentage}%)</span>
                        </span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </section>

            <section className="rounded-2xl border border-white/[0.08] bg-[#0B0D11]/90 p-6 shadow-lg">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h2 className="font-display text-base font-semibold text-[#F5F5F5]">
                    {t.allVisitors} ({filteredSessions.length})
                  </h2>
                  <p className="mt-0.5 text-xs text-[#71717A]">{t.allVisitorsSubtitle}</p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <div className="relative">
                    <Search className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-[#71717A]" />
                    <input
                      type="text"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder={t.searchPlaceholder}
                      className="w-56 rounded-xl border border-white/[0.08] bg-[#07080A] py-1.5 pr-3 pl-8 text-xs text-[#F5F5F5] placeholder-[#52525B] focus:border-[#BEFF46]/60 focus:outline-none"
                    />
                  </div>

                  <button
                    type="button"
                    onClick={() => setLiveOnly((prev) => !prev)}
                    className={`inline-flex cursor-pointer items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-medium transition-colors ${
                      liveOnly
                        ? "border-[#BEFF46]/45 bg-[#BEFF46]/15 text-[#BEFF46]"
                        : "border-white/[0.08] bg-[#07080A] text-[#A1A1AA] hover:text-[#F5F5F5]"
                    }`}
                  >
                    <span className="h-1.5 w-1.5 rounded-full bg-[#BEFF46]" />
                    {t.activeOnly}
                  </button>
                </div>
              </div>

              {displayedSessions.length === 0 ? (
                <div className="mt-6 rounded-xl border border-dashed border-white/[0.08] bg-[#07080A] py-12 text-center">
                  <p className="text-sm text-[#A1A1AA]">
                    {data && data.sessions.length > 0 ? t.noMatchingVisitors : t.noVisitorsHint}
                  </p>
                </div>
              ) : (
                <>
                  <div className="mt-5 overflow-x-auto">
                    <table className="w-full min-w-[780px] border-collapse text-left text-xs">
                      <thead>
                        <tr className="border-b border-white/[0.08] font-mono text-[10px] uppercase tracking-[0.14em] text-[#71717A]">
                          <th className="py-3 pr-4">{t.colWhen}</th>
                          <th className="py-3 pr-4">{t.colCountryCity}</th>
                          <th className="py-3 pr-4">{t.colDuration}</th>
                          <th className="py-3 pr-4">{t.colPages}</th>
                          <th className="py-3 pr-4">{t.colDevice}</th>
                          <th className="py-3">{t.colSource}</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-white/[0.05]">
                        {displayedSessions.map((session) => {
                          const isLive = referenceNowMs - session.lastSeenAt <= 2 * 60 * 1000;
                          const isEngaged = session.durationSeconds >= 30;
                          return (
                            <tr
                              key={session.id}
                              className="transition-colors hover:bg-white/[0.025]"
                            >
                              <td className="whitespace-nowrap py-3.5 pr-4">
                                <div className="flex items-center gap-2">
                                  <span
                                    title={isLive ? t.activeNowTitle : t.endedSessionTitle}
                                    className={`h-2 w-2 shrink-0 rounded-full ${
                                      isLive
                                        ? "bg-[#BEFF46] shadow-[0_0_8px_#BEFF46]"
                                        : "bg-white/[0.15]"
                                    }`}
                                  />
                                  <div>
                                    <div className="font-mono text-[#E4E4E7]">
                                      {formatDateTime(session.startedAt, dateLocale)}
                                    </div>
                                    <div className="text-[11px] text-[#71717A]">
                                      {formatRelativeTime(session.startedAt, referenceNowMs, t)}
                                    </div>
                                  </div>
                                </div>
                              </td>
                              <td className="whitespace-nowrap py-3.5 pr-4">
                                <div className="flex items-center gap-2">
                                  <span className="text-base leading-none">
                                    {countryCodeToFlag(session.country)}
                                  </span>
                                  <div>
                                    <div className="font-medium text-[#F5F5F5]">
                                      {getCountryName(session.country)}
                                    </div>
                                    {session.city && (
                                      <div className="text-[11px] text-[#71717A]">
                                        {session.city}
                                      </div>
                                    )}
                                  </div>
                                </div>
                              </td>
                              <td className="whitespace-nowrap py-3.5 pr-4">
                                <span
                                  className={`inline-flex items-center rounded-lg border px-2.5 py-1 font-mono text-xs font-semibold ${
                                    isEngaged
                                      ? "border-[#BEFF46]/30 bg-[#BEFF46]/10 text-[#BEFF46]"
                                      : "border-white/[0.08] bg-white/[0.03] text-[#D4D4D8]"
                                  }`}
                                >
                                  {formatDuration(session.durationSeconds)}
                                </span>
                              </td>
                              <td className="max-w-[260px] py-3.5 pr-4">
                                <div className="flex flex-wrap gap-1">
                                  {(session.pages.length > 0 ? session.pages : [session.path]).map(
                                    (p) => (
                                      <span
                                        key={p}
                                        className="rounded-md border border-white/[0.08] bg-[#07080A] px-2 py-0.5 font-mono text-[11px] text-[#D4D4D8]"
                                      >
                                        {p}
                                      </span>
                                    ),
                                  )}
                                </div>
                              </td>
                              <td className="whitespace-nowrap py-3.5 pr-4 text-[#A1A1AA]">
                                <div className="flex items-center gap-2">
                                  <DeviceIcon
                                    device={session.device}
                                    className="h-3.5 w-3.5 text-[#71717A]"
                                  />
                                  <span>
                                    {session.browser} · {session.os}
                                  </span>
                                </div>
                              </td>
                              <td className="whitespace-nowrap py-3.5">
                                <span className="rounded-md border border-white/[0.06] bg-[#07080A] px-2 py-0.5 font-mono text-[11px] text-[#A1A1AA]">
                                  {session.referrer ?? "Direct"}
                                </span>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>

                  {filteredSessions.length > visibleCount && (
                    <div className="mt-5 text-center">
                      <button
                        type="button"
                        onClick={() => setVisibleCount((prev) => prev + 25)}
                        className="cursor-pointer rounded-xl border border-white/[0.1] bg-[#07080A] px-4 py-2 text-xs font-medium text-[#E4E4E7] transition-colors hover:border-[#BEFF46]/50 hover:text-[#BEFF46]"
                      >
                        {t.loadMore} ({filteredSessions.length - visibleCount} {t.remaining})
                      </button>
                    </div>
                  )}
                </>
              )}
            </section>
          </>
        )}
      </main>
    </div>
  );
}
