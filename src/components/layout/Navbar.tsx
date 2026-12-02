"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import NextLink from "next/link";
import { ArrowUpRight, BarChart3, FileText, LogIn, LogOut, User, UserPlus } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { Link, usePathname } from "@/i18n/navigation";
import type { AppLocale } from "@/config/site";
import { getPanelTranslations } from "@/lib/panel-i18n";
import { PROJECTS } from "@/config/projects";
import { Logo } from "@/components/ui/Logo";
import { LanguageSwitcher } from "./LanguageSwitcher";
import { AuthModal, type AuthMode, type AuthUserSummary } from "./AuthModal";
import { cn } from "@/lib/utils";

const ALL_NAV_ITEMS = [
  { key: "services", id: "capabilities", href: "#capabilities" },
  { key: "work", id: "work", href: "#work" },
  { key: "about", id: "about", href: "#about" },
  { key: "contact", id: "contact", href: "#contact" },
] as const;

const NAV_ITEMS =
  PROJECTS.length > 0 ? ALL_NAV_ITEMS : ALL_NAV_ITEMS.filter((item) => item.key !== "work");

const subscribeNoop = () => () => {};
const getAdminCookieSnapshot = () =>
  typeof document !== "undefined" &&
  document.cookie.split("; ").some((entry) => entry === "anydo_admin_ui=1");
const getAdminServerSnapshot = () => false;

const getUserCookieRaw = () => {
  if (typeof document === "undefined") return "";
  const match = document.cookie
    .split("; ")
    .find((entry) => entry.startsWith("anydo_user_ui="));
  return match ? match.slice("anydo_user_ui=".length) : "";
};
const getUserServerSnapshot = () => "";

function parseUserCookie(raw: string): AuthUserSummary | null {
  if (!raw) return null;
  try {
    let jsonText = "";
    if (raw.includes("%")) {
      // Legacy URL-encoded or double-encoded cookie fallback
      let decoded = decodeURIComponent(raw);
      if (decoded.startsWith("%7B") || decoded.startsWith("%7b")) {
        decoded = decodeURIComponent(decoded);
      }
      jsonText = decoded;
    } else {
      // Standard base64url cookie
      const base64 = raw.replace(/-/g, "+").replace(/_/g, "/");
      const padded = base64.padEnd(base64.length + ((4 - (base64.length % 4)) % 4), "=");
      const binary = atob(padded);
      const bytes = Uint8Array.from(binary, (c) => c.charCodeAt(0));
      jsonText = new TextDecoder().decode(bytes);
    }

    const parsed = JSON.parse(jsonText) as Partial<AuthUserSummary>;
    if (typeof parsed.name === "string" && typeof parsed.email === "string") {
      return {
        name: parsed.name,
        email: parsed.email,
        role: parsed.role === "admin" ? "admin" : "user",
      };
    }
    return null;
  } catch {
    return null;
  }
}

export function Navbar() {
  const t = useTranslations("nav");
  const tA11y = useTranslations("a11y");
  const locale = useLocale() as AppLocale;
  const authT = getPanelTranslations(locale).auth;
  const pathname = usePathname();

  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [activeSection, setActiveSection] = useState<string | null>(null);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authModalMode, setAuthModalMode] = useState<AuthMode>("login");
  const [userOverride, setUserOverride] = useState<AuthUserSummary | null | undefined>(undefined);

  const hasAdminCookie = useSyncExternalStore(
    subscribeNoop,
    getAdminCookieSnapshot,
    getAdminServerSnapshot,
  );
  const rawUserCookie = useSyncExternalStore(
    subscribeNoop,
    getUserCookieRaw,
    getUserServerSnapshot,
  );

  const currentUser = userOverride !== undefined ? userOverride : parseUserCookie(rawUserCookie);
  const showAdminLink = hasAdminCookie || currentUser?.role === "admin";

  const openAuthModal = (mode: AuthMode) => {
    setAuthModalMode(mode);
    setAuthModalOpen(true);
    setMobileOpen(false);
  };

  const handleUserLogout = async () => {
    await fetch("/api/auth/logout", { method: "DELETE" });
    setUserOverride(null);
    setMobileOpen(false);
  };

  const isHomePage = pathname === "/" || pathname === "";
  const navItems = NAV_ITEMS;

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 18);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!isHomePage) return;

    const sectionIds = navItems.map((item) => item.id);
    const elements = sectionIds
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => Boolean(el));

    if (elements.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];

        if (visible?.target.id) {
          setActiveSection(visible.target.id);
        }
      },
      { rootMargin: "-30% 0px -55% 0px", threshold: [0.1, 0.35, 0.6] }
    );

    elements.forEach((el) => observer.observe(el));

    const clearOnTop = () => {
      if (window.scrollY < 260) setActiveSection(null);
    };
    window.addEventListener("scroll", clearOnTop, { passive: true });

    return () => {
      observer.disconnect();
      window.removeEventListener("scroll", clearOnTop);
    };
  }, [isHomePage, navItems]);

  useEffect(() => {
    if (!mobileOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setMobileOpen(false);
    };
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [mobileOpen]);

  const resolveHref = (hash: string) => (isHomePage ? hash : `/${hash}`);

  return (
    <header className="sticky top-0 z-40 w-full bg-[#040506]/0 px-3 pt-2.5 pb-1 sm:px-[4.5%] sm:pt-3">
      {/* Floating Smoked-Glass Navigation Bar */}
      <div
        className={cn(
          "relative mx-auto flex h-[64px] w-full max-w-[1640px] items-center justify-between gap-4 rounded-2xl border px-4 transition-[background-color,border-color,box-shadow] duration-200 sm:px-6 md:h-[76px] lg:px-7",
          scrolled
            ? "border-white/[0.15] bg-[#080A0D]/96 md:bg-[#080A0D]/90 md:backdrop-blur-xl shadow-[0_12px_32px_-12px_rgba(0,0,0,0.9),inset_0_1px_0_rgba(255,255,255,0.08)]"
            : "border-white/[0.10] bg-[#0B0D11]/95 md:bg-[#0B0D11]/80 md:backdrop-blur-lg shadow-[0_10px_28px_-10px_rgba(0,0,0,0.82),inset_0_1px_0_rgba(255,255,255,0.06)]"
        )}
      >
        {/* Top Specular Metallic Highlight + Subtle Electric-Lime Center Glint */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-10 top-0 h-px bg-gradient-to-r from-transparent via-white/[0.22] to-transparent"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-[34%] top-0 h-px bg-gradient-to-r from-transparent via-[#BEFF46]/45 to-transparent"
        />

        {/* Left: Larger Original ANYDO Logo */}
        <Link
          href="/"
          data-testid="navbar-logo-link"
          className="inline-flex shrink-0 items-center py-1 transition-all duration-200 hover:opacity-90"
          onClick={(event) => {
            setMobileOpen(false);
            setActiveSection(null);
            if (isHomePage) {
              event.preventDefault();
              if (window.location.hash) {
                window.history.replaceState(null, "", window.location.pathname + window.location.search);
              }
              const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
              window.scrollTo({ top: 0, behavior: prefersReduced ? "auto" : "smooth" });
            }
          }}
        >
          <Logo
            size="lg"
            className="text-[1.8rem] tracking-[-0.058em] sm:text-[2.1rem] md:text-[2.25rem]"
          />
        </Link>

        {/* Center: Recessed Smoked-Glass Navigation Capsule with Active Indicator */}
        <nav
          aria-label={tA11y("primaryNavigation")}
          className="hidden md:flex md:items-center md:gap-1 md:rounded-xl md:border md:border-white/[0.07] md:bg-white/[0.025] md:p-1"
        >
          {navItems.map((item) => {
            const isActive = activeSection === item.id;
            return (
              <Link
                key={item.key}
                href={resolveHref(item.href)}
                onClick={() => setActiveSection(item.id)}
                aria-current={isActive ? "location" : undefined}
                className={cn(
                  "group relative inline-flex items-center gap-2 rounded-lg px-4 py-2 text-[14.5px] font-medium tracking-[-0.01em] transition-all duration-200",
                  isActive
                    ? "bg-white/[0.07] text-[#FFFFFF]"
                    : "text-[#C8CBD3] hover:bg-white/[0.045] hover:text-[#FFFFFF]"
                )}
              >
                <span>{t(item.key)}</span>
                <span
                  aria-hidden="true"
                  className={cn(
                    "pointer-events-none absolute inset-x-3.5 bottom-1 h-[2px] rounded-full bg-[#BEFF46] transition-all duration-200 motion-reduce:transition-none",
                    isActive
                      ? "scale-x-100 opacity-100 shadow-[0_0_10px_rgba(190,255,70,0.85)]"
                      : "origin-center scale-x-0 opacity-0 group-hover:scale-x-75 group-hover:opacity-75"
                  )}
                />
              </Link>
            );
          })}
        </nav>

        {/* Right: Flag Language Dropdown + Request Form + CTA + Admin & Profile */}
        <div className="hidden md:flex md:items-center md:gap-2.5 lg:gap-3">
          <LanguageSwitcher />

          <span className="h-5 w-px bg-white/[0.12]" aria-hidden="true" />

          <Link
            href="/request"
            className={cn(
              "group inline-flex h-10 items-center gap-2 rounded-xl border px-4 text-[13.5px] font-medium tracking-[-0.01em] transition-all duration-200 hover:-translate-y-0.5 active:scale-[0.98]",
              pathname === "/request"
                ? "border-[#BEFF46]/65 bg-[#BEFF46]/[0.12] text-[#BEFF46]"
                : "border-white/[0.14] bg-white/[0.04] text-[#F5F5F5] hover:border-[#BEFF46]/60 hover:bg-white/[0.07] hover:text-[#BEFF46]"
            )}
          >
            <FileText className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>{t("requestProject")}</span>
          </Link>

          <Link
            href={resolveHref("#contact")}
            className="group inline-flex h-10 items-center gap-2 rounded-xl bg-[#BEFF46] px-5 text-[14px] font-semibold tracking-[-0.01em] text-[#08090A] shadow-[0_0_26px_-4px_rgba(190,255,70,0.45)] transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#D0FF78] hover:shadow-[0_0_34px_-2px_rgba(190,255,70,0.62)] active:scale-[0.98]"
          >
            <span>{t("directContact")}</span>
            <ArrowUpRight
              className="h-4 w-4 shrink-0 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
              aria-hidden="true"
            />
          </Link>

          <span className="h-5 w-px bg-white/[0.12]" aria-hidden="true" />

          {showAdminLink ? (
            <NextLink
              href="/admin/analytics"
              className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-[#BEFF46]/30 bg-[#BEFF46]/[0.07] px-3 text-[13px] font-medium text-[#BEFF46] transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#BEFF46]/[0.14] active:scale-[0.98]"
            >
              <BarChart3 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>Admin</span>
            </NextLink>
          ) : null}

          {currentUser ? (
            <div className="inline-flex h-10 items-center rounded-xl border border-white/[0.12] bg-white/[0.04] pr-1 text-[13px] text-[#E4E4E7] transition-colors hover:border-[#BEFF46]/45">
              <NextLink
                href="/profile"
                title={authT.openProfile}
                className="inline-flex h-full items-center gap-2 pr-2 pl-3 transition-colors hover:text-[#BEFF46]"
              >
                <User className="h-3.5 w-3.5 text-[#BEFF46]" aria-hidden="true" />
                <span className="max-w-[120px] truncate font-medium">{currentUser.name}</span>
              </NextLink>
              <button
                type="button"
                onClick={handleUserLogout}
                title={authT.logout}
                className="cursor-pointer rounded-lg p-1.5 text-[#A1A1AA] transition-colors hover:bg-white/[0.08] hover:text-red-300"
              >
                <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>
          ) : (
            <div className="inline-flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => openAuthModal("login")}
                className="inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-xl border border-white/[0.12] bg-white/[0.03] px-3 text-[13px] font-medium text-[#D4D4D8] transition-all duration-200 hover:-translate-y-0.5 hover:border-white/[0.25] hover:bg-white/[0.07] hover:text-[#FFFFFF]"
              >
                <LogIn className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>Login</span>
              </button>
              <button
                type="button"
                onClick={() => openAuthModal("register")}
                className="inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-xl border border-[#BEFF46]/35 bg-[#BEFF46]/[0.08] px-3 text-[13px] font-medium text-[#BEFF46] transition-all duration-200 hover:-translate-y-0.5 hover:border-[#BEFF46]/70 hover:bg-[#BEFF46]/[0.16]"
              >
                <UserPlus className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>Register</span>
              </button>
            </div>
          )}
        </div>

        {/* Mobile Controls: Compact Flag Dropdown + Custom Animated Hamburger */}
        <div className="flex items-center gap-2.5 md:hidden">
          <LanguageSwitcher compact />

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            aria-controls="mobile-nav-drawer"
            aria-label={mobileOpen ? tA11y("closeMenu") : tA11y("openMenu")}
            className={cn(
              "relative inline-flex h-9 w-10 items-center justify-center rounded-xl border transition-all duration-200 cursor-pointer",
              mobileOpen
                ? "border-[#BEFF46]/55 bg-[#BEFF46]/[0.08]"
                : "border-white/[0.12] bg-white/[0.04] hover:border-white/[0.24]"
            )}
          >
            <span
              aria-hidden="true"
              className={cn(
                "absolute block h-[1.5px] w-4 rounded-full transition-all duration-200 motion-reduce:transition-none",
                mobileOpen
                  ? "translate-y-0 rotate-45 bg-[#BEFF46]"
                  : "-translate-y-[3.5px] bg-[#F5F5F5]"
              )}
            />
            <span
              aria-hidden="true"
              className={cn(
                "absolute block h-[1.5px] rounded-full transition-all duration-200 motion-reduce:transition-none",
                mobileOpen
                  ? "w-4 translate-y-0 -rotate-45 bg-[#BEFF46]"
                  : "w-3 translate-x-[2px] translate-y-[3.5px] bg-[#BEFF46]"
              )}
            />
          </button>
        </div>
      </div>

      {/* Elegant Dark Smoked-Glass Mobile Navigation Panel */}
      {mobileOpen ? (
        <div
          id="mobile-nav-drawer"
          className="mx-auto mt-2.5 max-w-[1640px] overflow-hidden rounded-2xl border border-white/[0.12] bg-[#0A0D11]/98 p-5 shadow-[0_24px_48px_-14px_rgba(0,0,0,0.96),inset_0_1px_0_rgba(255,255,255,0.08)] md:hidden"
        >
          <nav aria-label={tA11y("mobileNavigation")} className="divide-y divide-white/[0.08]">
            {navItems.map((item, idx) => {
              const isActive = activeSection === item.id;
              return (
                <Link
                  key={item.key}
                  href={resolveHref(item.href)}
                  onClick={() => {
                    setActiveSection(item.id);
                    setMobileOpen(false);
                  }}
                  className="group flex items-center justify-between py-4 transition-colors"
                >
                  <span className="flex items-baseline gap-3">
                    <span className="font-mono text-xs text-[#BEFF46]">
                      {String(idx + 1).padStart(2, "0")}
                    </span>
                    <span
                      className={cn(
                        "font-display text-xl font-semibold tracking-[-0.02em]",
                        isActive ? "text-[#BEFF46]" : "text-[#F5F5F5] group-hover:text-[#BEFF46]"
                      )}
                    >
                      {t(item.key)}
                    </span>
                  </span>
                  <ArrowUpRight
                    className="h-4 w-4 text-[#9A9AA3] transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[#BEFF46]"
                    aria-hidden="true"
                  />
                </Link>
              );
            })}
          </nav>

          <div className="mt-5 flex flex-col gap-2.5 pt-1">
            <Link
              href="/request"
              onClick={() => setMobileOpen(false)}
              className="flex h-12 w-full items-center justify-center gap-2 rounded-xl border border-white/[0.14] bg-white/[0.05] px-6 text-sm font-medium text-[#F5F5F5] transition-colors hover:border-[#BEFF46]/60 hover:text-[#BEFF46]"
            >
              <FileText className="h-4 w-4" aria-hidden="true" />
              <span>{t("requestProject")}</span>
            </Link>

            <Link
              href={resolveHref("#contact")}
              onClick={() => setMobileOpen(false)}
              className="flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-[#BEFF46] px-6 text-sm font-semibold text-[#08090A] shadow-[0_0_26px_-4px_rgba(190,255,70,0.45)]"
            >
              <span>{t("directContact")}</span>
              <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
            </Link>

            {showAdminLink ? (
              <NextLink
                href="/admin/analytics"
                onClick={() => setMobileOpen(false)}
                className="flex h-11 w-full items-center justify-center gap-2 rounded-xl border border-[#BEFF46]/35 bg-[#BEFF46]/[0.08] px-6 text-sm font-medium text-[#BEFF46]"
              >
                <BarChart3 className="h-4 w-4" aria-hidden="true" />
                <span>Admin</span>
              </NextLink>
            ) : null}

            {currentUser ? (
              <div className="flex items-center justify-between rounded-xl border border-white/[0.12] bg-white/[0.04] px-4 py-2.5 text-sm">
                <NextLink
                  href="/profile"
                  onClick={() => setMobileOpen(false)}
                  className="flex items-center gap-2 font-medium text-[#F5F5F5] hover:text-[#BEFF46]"
                >
                  <User className="h-4 w-4 text-[#BEFF46]" aria-hidden="true" />
                  <span>{currentUser.name}</span>
                </NextLink>
                <button
                  type="button"
                  onClick={handleUserLogout}
                  className="inline-flex cursor-pointer items-center gap-1 text-xs text-red-300"
                >
                  <LogOut className="h-3.5 w-3.5" />
                  {authT.logout}
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => openAuthModal("login")}
                  className="flex h-11 cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-white/[0.14] bg-white/[0.04] text-sm font-medium text-[#F5F5F5]"
                >
                  <LogIn className="h-4 w-4" aria-hidden="true" />
                  <span>Login</span>
                </button>
                <button
                  type="button"
                  onClick={() => openAuthModal("register")}
                  className="flex h-11 cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-[#BEFF46]/35 bg-[#BEFF46]/[0.08] text-sm font-medium text-[#BEFF46]"
                >
                  <UserPlus className="h-4 w-4" aria-hidden="true" />
                  <span>Register</span>
                </button>
              </div>
            )}
          </div>
        </div>
      ) : null}

      <AuthModal
        key={authModalOpen ? `${authModalMode}-${locale}` : "closed"}
        open={authModalOpen}
        initialMode={authModalMode}
        locale={locale}
        onClose={() => setAuthModalOpen(false)}
        onSuccess={(user) => setUserOverride(user)}
      />
    </header>
  );
}
