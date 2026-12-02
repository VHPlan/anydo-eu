"use client";

import { useCallback, useMemo, useState, type FormEvent } from "react";
import Link from "next/link";
import {
  Activity,
  ArrowLeft,
  Clock,
  Globe,
  Laptop,
  Lock,
  LogOut,
  RefreshCw,
  Smartphone,
  Tablet,
  Users,
} from "lucide-react";
import type {
  AnalyticsRange,
  AnalyticsSummary,
  DeviceType,
} from "@/lib/visitor-analytics";

interface AnalyticsDashboardProps {
  initialAuthenticated: boolean;
  passwordConfigured: boolean;
  initialData: AnalyticsSummary | null;
}

const RANGES: Array<{ value: AnalyticsRange; label: string }> = [
  { value: "24h", label: "Ultimele 24h" },
  { value: "7d", label: "7 zile" },
  { value: "30d", label: "30 zile" },
  { value: "all", label: "Tot" },
];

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

function countryCodeToFlag(code: string): string {
  if (!/^[A-Z]{2}$/.test(code)) return "🌐";
  const offset = 127397;
  return String.fromCodePoint(code.charCodeAt(0) + offset, code.charCodeAt(1) + offset);
}

function formatDateTime(timestampMs: number): string {
  try {
    return new Intl.DateTimeFormat("ro-RO", {
      day: "2-digit",
      month: "short",
      hour: "2-digit",
      minute: "2-digit",
    }).format(new Date(timestampMs));
  } catch {
    return new Date(timestampMs).toISOString().slice(0, 16).replace("T", " ");
  }
}

function DeviceIcon({ device }: { device: DeviceType }) {
  if (device === "Mobile") return <Smartphone className="h-3.5 w-3.5 text-[#A1A1AA]" />;
  if (device === "Tablet") return <Tablet className="h-3.5 w-3.5 text-[#A1A1AA]" />;
  return <Laptop className="h-3.5 w-3.5 text-[#A1A1AA]" />;
}

export function AnalyticsDashboard({
  initialAuthenticated,
  passwordConfigured,
  initialData,
}: AnalyticsDashboardProps) {
  const [authenticated, setAuthenticated] = useState(initialAuthenticated);
  const [password, setPassword] = useState("");
  const [authError, setAuthError] = useState<string | null>(null);
  const [authLoading, setAuthLoading] = useState(false);

  const [range, setRange] = useState<AnalyticsRange>(initialData?.range ?? "7d");
  const [data, setData] = useState<AnalyticsSummary | null>(initialData);
  const [loading, setLoading] = useState(false);
  const [fetchError, setFetchError] = useState<string | null>(null);

  const regionNames = useMemo(() => {
    try {
      return new Intl.DisplayNames(["ro"], { type: "region" });
    } catch {
      return null;
    }
  }, []);

  const getCountryName = useCallback(
    (code: string) => {
      if (code === "UNKNOWN") return "Necunoscut / Local";
      return regionNames?.of(code) ?? code;
    },
    [regionNames],
  );

  const loadAnalytics = useCallback(async (selectedRange: AnalyticsRange) => {
    setLoading(true);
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
      setFetchError("Nu s-au putut încărca datele. Încearcă din nou.");
    } finally {
      setLoading(false);
    }
  }, []);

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
        setAuthError(
          "Parola admin nu este configurată. Adaugă ADMIN_ANALYTICS_PASSWORD în .env.local sau Vercel.",
        );
        return;
      }

      if (!res.ok) {
        setAuthError("Parolă incorectă.");
        return;
      }

      setPassword("");
      setAuthenticated(true);
      await loadAnalytics(range);
    } catch {
      setAuthError("Eroare de rețea. Încearcă din nou.");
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
    await loadAnalytics(nextRange);
  };

  if (!authenticated) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#050608] px-4 py-12">
        <div className="w-full max-w-md rounded-2xl border border-[#26282A] bg-[#111214] p-8 shadow-2xl">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#26282A] bg-[#18191B] text-[#BEFF46]">
              <Lock className="h-5 w-5" />
            </div>
            <div>
              <p className="font-mono text-xs uppercase tracking-widest text-[#BEFF46]">
                ANYDO Admin
              </p>
              <h1 className="font-display text-xl font-semibold text-[#F5F5F5]">
                Statistici Vizitatori
              </h1>
            </div>
          </div>

          {!passwordConfigured && (
            <div className="mt-5 rounded-xl border border-amber-500/30 bg-amber-500/10 p-3.5 text-xs leading-relaxed text-amber-200">
              Variabila <code className="font-mono text-amber-100">ADMIN_ANALYTICS_PASSWORD</code> nu
              este setată încă. Adaug-o în <code className="font-mono">.env.local</code> (local)
              sau în Vercel Environment Variables (producție).
            </div>
          )}

          <form onSubmit={handleLogin} className="mt-6 space-y-4">
            <div>
              <label
                htmlFor="admin-password"
                className="mb-1.5 block text-xs font-medium text-[#A1A1AA]"
              >
                Parolă acces
              </label>
              <input
                id="admin-password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Introdu parola admin"
                autoComplete="current-password"
                required
                className="w-full rounded-xl border border-[#26282A] bg-[#08090A] px-3.5 py-2.5 text-sm text-[#F5F5F5] placeholder-[#52525B] focus:border-[#BEFF46] focus:outline-none"
              />
            </div>

            {authError && (
              <p className="text-xs font-medium text-red-400" role="alert">
                {authError}
              </p>
            )}

            <button
              type="submit"
              disabled={authLoading}
              className="w-full cursor-pointer rounded-xl bg-[#BEFF46] px-4 py-2.5 text-sm font-semibold text-[#050608] transition-opacity hover:opacity-90 disabled:opacity-50"
            >
              {authLoading ? "Se verifică..." : "Intră în dashboard"}
            </button>
          </form>

          <div className="mt-6 border-t border-[#26282A] pt-4 text-center">
            <Link
              href="/ro"
              className="inline-flex items-center gap-1.5 text-xs text-[#A1A1AA] transition-colors hover:text-[#F5F5F5]"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Înapoi la site
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const referenceNowMs = data?.generatedAt ?? 0;

  return (
    <div className="min-h-screen bg-[#050608] text-[#F5F5F5]">
      <header className="sticky top-0 z-20 border-b border-[#26282A] bg-[#050608]/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-4 py-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <Link
              href="/ro"
              className="font-display text-lg font-bold tracking-tight text-[#F5F5F5]"
            >
              any<span className="text-[#BEFF46]">do.</span>
            </Link>
            <span className="text-[#26282A]">/</span>
            <span className="font-mono text-xs uppercase tracking-widest text-[#A1A1AA]">
              Visitor Analytics
            </span>
            {data && (
              <span
                className={`rounded-full border px-2.5 py-0.5 font-mono text-[11px] ${
                  data.storageMode === "upstash"
                    ? "border-[#BEFF46]/30 bg-[#BEFF46]/10 text-[#BEFF46]"
                    : data.storageMode === "local"
                      ? "border-sky-500/30 bg-sky-500/10 text-sky-300"
                      : "border-amber-500/30 bg-amber-500/10 text-amber-300"
                }`}
              >
                {data.storageMode === "upstash"
                  ? "Upstash Redis"
                  : data.storageMode === "local"
                    ? "Local Dev File"
                    : "Memory (temporar)"}
              </span>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="flex rounded-xl border border-[#26282A] bg-[#111214] p-1">
              {RANGES.map((item) => (
                <button
                  key={item.value}
                  type="button"
                  onClick={() => handleRangeChange(item.value)}
                  className={`cursor-pointer rounded-lg px-2.5 py-1 text-xs font-medium transition-colors ${
                    range === item.value
                      ? "bg-[#BEFF46] text-[#050608]"
                      : "text-[#A1A1AA] hover:text-[#F5F5F5]"
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={() => loadAnalytics(range)}
              disabled={loading}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-[#26282A] bg-[#111214] px-3 py-1.5 text-xs font-medium text-[#F5F5F5] transition-colors hover:border-[#3F4246] disabled:opacity-50"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} />
              Refresh
            </button>

            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-[#26282A] bg-[#111214] px-3 py-1.5 text-xs font-medium text-[#A1A1AA] transition-colors hover:border-red-500/40 hover:text-red-300"
            >
              <LogOut className="h-3.5 w-3.5" />
              Ieșire
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl space-y-6 px-4 py-8 sm:px-6 lg:px-8">
        {data?.storageMode === "memory" && (
          <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 p-4 text-xs leading-relaxed text-amber-200">
            <strong>Stocare temporară activă:</strong> Pentru a păstra istoricul permanent pe
            Vercel, conectează o bază gratuită <strong>Upstash Redis</strong> din Vercel Dashboard →
            Storage (setează <code className="font-mono">UPSTASH_REDIS_REST_URL</code> și{" "}
            <code className="font-mono">UPSTASH_REDIS_REST_TOKEN</code>).
          </div>
        )}

        {fetchError && (
          <div className="rounded-xl border border-red-500/30 bg-red-500/10 p-4 text-xs text-red-300">
            {fetchError}
          </div>
        )}

        {/* KPI Cards */}
        <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-2xl border border-[#26282A] bg-[#111214] p-5">
            <div className="flex items-center justify-between text-xs text-[#A1A1AA]">
              <span>Total Vizite</span>
              <Users className="h-4 w-4 text-[#BEFF46]" />
            </div>
            <p className="mt-3 font-display text-3xl font-bold text-[#F5F5F5]">
              {data?.totalVisits ?? 0}
            </p>
          </div>

          <div className="rounded-2xl border border-[#26282A] bg-[#111214] p-5">
            <div className="flex items-center justify-between text-xs text-[#A1A1AA]">
              <span>Activi acum (2 min)</span>
              <Activity className="h-4 w-4 text-[#BEFF46]" />
            </div>
            <div className="mt-3 flex items-center gap-2.5">
              <span className="h-2.5 w-2.5 rounded-full bg-[#BEFF46]" />
              <p className="font-display text-3xl font-bold text-[#F5F5F5]">
                {data?.activeNow ?? 0}
              </p>
            </div>
          </div>

          <div className="rounded-2xl border border-[#26282A] bg-[#111214] p-5">
            <div className="flex items-center justify-between text-xs text-[#A1A1AA]">
              <span>Durată Medie</span>
              <Clock className="h-4 w-4 text-[#BEFF46]" />
            </div>
            <p className="mt-3 font-display text-3xl font-bold text-[#F5F5F5]">
              {formatDuration(data?.avgDurationSeconds ?? 0)}
            </p>
          </div>

          <div className="rounded-2xl border border-[#26282A] bg-[#111214] p-5">
            <div className="flex items-center justify-between text-xs text-[#A1A1AA]">
              <span>Țări Distincte</span>
              <Globe className="h-4 w-4 text-[#BEFF46]" />
            </div>
            <p className="mt-3 font-display text-3xl font-bold text-[#F5F5F5]">
              {data?.uniqueCountries ?? 0}
            </p>
          </div>
        </section>

        {/* Countries & Top Pages */}
        <section className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          <div className="rounded-2xl border border-[#26282A] bg-[#111214] p-6 lg:col-span-2">
            <h2 className="font-display text-base font-semibold text-[#F5F5F5]">
              Vizitatori pe Țări
            </h2>
            {!data || data.countries.length === 0 ? (
              <p className="mt-4 text-sm text-[#71717A]">
                Nu există încă vizite înregistrate în acest interval.
              </p>
            ) : (
              <div className="mt-4 space-y-3">
                {data.countries.map((item) => (
                  <div key={item.country} className="space-y-1.5">
                    <div className="flex items-center justify-between text-sm">
                      <div className="flex items-center gap-2">
                        <span className="text-base leading-none">
                          {countryCodeToFlag(item.country)}
                        </span>
                        <span className="font-medium text-[#F5F5F5]">
                          {getCountryName(item.country)}
                        </span>
                        <span className="font-mono text-[11px] text-[#71717A]">
                          ({item.country})
                        </span>
                      </div>
                      <div className="flex items-center gap-4 font-mono text-xs">
                        <span className="text-[#A1A1AA]">
                          medie {formatDuration(item.avgDurationSeconds)}
                        </span>
                        <span className="font-semibold text-[#F5F5F5]">
                          {item.visits} ({item.percentage}%)
                        </span>
                      </div>
                    </div>
                    <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#1C1E21]">
                      <div
                        className="h-full rounded-full bg-[#BEFF46]"
                        style={{ width: `${Math.max(4, item.percentage)}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="rounded-2xl border border-[#26282A] bg-[#111214] p-6">
            <h2 className="font-display text-base font-semibold text-[#F5F5F5]">
              Pagini Vizitate
            </h2>
            {!data || data.topPages.length === 0 ? (
              <p className="mt-4 text-sm text-[#71717A]">Nicio pagină încă.</p>
            ) : (
              <ul className="mt-4 space-y-2.5">
                {data.topPages.map((page) => (
                  <li
                    key={page.path}
                    className="flex items-center justify-between rounded-lg border border-[#1E2023] bg-[#0B0C0E] px-3 py-2 text-xs"
                  >
                    <span className="truncate font-mono text-[#E4E4E7]">{page.path}</span>
                    <span className="ml-3 shrink-0 font-mono font-semibold text-[#BEFF46]">
                      {page.views}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </section>

        {/* All Visitors Table */}
        <section className="rounded-2xl border border-[#26282A] bg-[#111214] p-6">
          <div className="flex items-center justify-between gap-4">
            <h2 className="font-display text-base font-semibold text-[#F5F5F5]">
              Toți Vizitatorii ({data?.sessions.length ?? 0})
            </h2>
            <span className="font-mono text-xs text-[#71717A]">
              Cele mai recente 500 sesiuni
            </span>
          </div>

          {!data || data.sessions.length === 0 ? (
            <p className="mt-6 text-sm text-[#71717A]">
              Încă nu a intrat niciun vizitator. Deschide site-ul într-un tab nou și apasă Refresh.
            </p>
          ) : (
            <div className="mt-4 overflow-x-auto">
              <table className="w-full min-w-[720px] border-collapse text-left text-xs">
                <thead>
                  <tr className="border-b border-[#26282A] font-mono text-[11px] uppercase tracking-wider text-[#71717A]">
                    <th className="py-3 pr-4">Data / Ora</th>
                    <th className="py-3 pr-4">Țară & Oraș</th>
                    <th className="py-3 pr-4">Cât a stat</th>
                    <th className="py-3 pr-4">Pagini</th>
                    <th className="py-3 pr-4">Dispozitiv</th>
                    <th className="py-3">Sursă</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#1E2023]">
                  {data.sessions.map((session) => {
                    const isLive = referenceNowMs - session.lastSeenAt <= 2 * 60 * 1000;
                    return (
                      <tr key={session.id} className="hover:bg-[#16181B]">
                        <td className="whitespace-nowrap py-3 pr-4 font-mono text-[#D4D4D8]">
                          <div className="flex items-center gap-2">
                            {isLive && (
                              <span
                                title="Activ acum"
                                className="h-2 w-2 rounded-full bg-[#BEFF46]"
                              />
                            )}
                            <span>{formatDateTime(session.startedAt)}</span>
                          </div>
                        </td>
                        <td className="whitespace-nowrap py-3 pr-4">
                          <div className="flex items-center gap-2">
                            <span className="text-sm">{countryCodeToFlag(session.country)}</span>
                            <span className="font-medium text-[#F5F5F5]">
                              {getCountryName(session.country)}
                            </span>
                            {session.city && (
                              <span className="text-[#71717A]">· {session.city}</span>
                            )}
                          </div>
                        </td>
                        <td className="whitespace-nowrap py-3 pr-4 font-mono font-semibold text-[#BEFF46]">
                          {formatDuration(session.durationSeconds)}
                        </td>
                        <td className="max-w-[240px] py-3 pr-4">
                          <div className="flex flex-wrap gap-1">
                            {(session.pages.length > 0 ? session.pages : [session.path]).map(
                              (p) => (
                                <span
                                  key={p}
                                  className="rounded border border-[#26282A] bg-[#0B0C0E] px-1.5 py-0.5 font-mono text-[11px] text-[#D4D4D8]"
                                >
                                  {p}
                                </span>
                              ),
                            )}
                          </div>
                        </td>
                        <td className="whitespace-nowrap py-3 pr-4 text-[#A1A1AA]">
                          <div className="flex items-center gap-1.5">
                            <DeviceIcon device={session.device} />
                            <span>
                              {session.browser} · {session.os}
                            </span>
                          </div>
                        </td>
                        <td className="whitespace-nowrap py-3 font-mono text-[#A1A1AA]">
                          {session.referrer ?? "Direct"}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </main>
    </div>
  );
}
