"use client";

import { useEffect, useId, useRef, useState, type KeyboardEvent } from "react";
import Image from "next/image";
import { Check, ChevronDown } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { usePathname, useRouter } from "@/i18n/navigation";
import { SUPPORTED_LOCALES, siteConfig, type AppLocale } from "@/config/site";
import { persistLocalePreference } from "@/lib/locale-cookie";
import { cn } from "@/lib/utils";

interface LanguageSwitcherProps {
  className?: string;
  compact?: boolean;
}

const FLAG_ASSETS: Record<AppLocale, string> = {
  en: "/flags/gb.svg",
  de: "/flags/de.svg",
  ro: "/flags/ro.svg",
};

export function LanguageSwitcher({ className, compact = false }: LanguageSwitcherProps) {
  const currentLocale = useLocale() as AppLocale;
  const pathname = usePathname();
  const router = useRouter();
  const tA11y = useTranslations("a11y");

  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const listboxId = useId();

  useEffect(() => {
    if (!open) return;

    const handlePointerDown = (event: MouseEvent | TouchEvent) => {
      if (!containerRef.current?.contains(event.target as Node)) {
        setOpen(false);
      }
    };

    const handleKeyDown = (event: globalThis.KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false);
        buttonRef.current?.focus();
      }
    };

    document.addEventListener("mousedown", handlePointerDown);
    document.addEventListener("touchstart", handlePointerDown, { passive: true });
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handlePointerDown);
      document.removeEventListener("touchstart", handlePointerDown);
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [open]);

  const handleSelect = (nextLocale: AppLocale) => {
    setOpen(false);
    if (nextLocale === currentLocale) return;

    persistLocalePreference(nextLocale);
    const hash = typeof window !== "undefined" ? window.location.hash : "";
    router.replace(`${pathname}${hash}`, { locale: nextLocale });
  };

  const handleTriggerKeyDown = (event: KeyboardEvent<HTMLButtonElement>) => {
    if (event.key === "ArrowDown" || event.key === "Enter" || event.key === " ") {
      if (!open) {
        event.preventDefault();
        setOpen(true);
      }
    }
  };

  return (
    <div ref={containerRef} className={cn("relative", className)}>
      <button
        ref={buttonRef}
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        onKeyDown={handleTriggerKeyDown}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={listboxId}
        aria-label={`${tA11y("languageSelector")}: ${siteConfig.localeLabels[currentLocale]} — ${siteConfig.localeNames[currentLocale]}`}
        data-testid="language-switcher-trigger"
        className={cn(
          "group inline-flex items-center gap-2 rounded-xl border transition-all duration-200 cursor-pointer",
          compact ? "h-9 px-2.5 text-xs" : "h-10 px-3 text-[13px]",
          open
            ? "border-[#BEFF46]/55 bg-white/[0.08] text-[#FFFFFF] shadow-[0_0_20px_-6px_rgba(190,255,70,0.35)]"
            : "border-white/[0.11] bg-white/[0.035] text-[#E4E4E7] hover:border-white/[0.22] hover:bg-white/[0.065] hover:text-[#FFFFFF]"
        )}
      >
        <Image
          src={FLAG_ASSETS[currentLocale]}
          alt=""
          width={18}
          height={12}
          unoptimized
          className="h-[12px] w-[18px] shrink-0 rounded-[2px] object-cover ring-1 ring-white/20"
        />
        <span className="font-mono font-semibold tracking-[0.06em]">
          {siteConfig.localeLabels[currentLocale]}
        </span>
        <ChevronDown
          className={cn(
            "h-3.5 w-3.5 text-[#A1A1AA] transition-transform duration-200 motion-reduce:transition-none",
            open ? "rotate-180 text-[#BEFF46]" : "group-hover:text-[#F5F5F5]"
          )}
          aria-hidden="true"
        />
      </button>

      {/* Dark Smoked-Glass Animated Dropdown */}
      <div
        id={listboxId}
        role="listbox"
        aria-label={tA11y("languageSelector")}
        aria-hidden={!open}
        className={cn(
          "absolute right-0 z-50 mt-2 w-[186px] origin-top-right overflow-hidden rounded-xl border border-white/[0.12] bg-[#0B0E12]/96 p-1.5 backdrop-blur-2xl shadow-[0_24px_56px_-12px_rgba(0,0,0,0.95),inset_0_1px_0_rgba(255,255,255,0.08)] transition-all duration-200 motion-reduce:transition-none",
          open
            ? "pointer-events-auto translate-y-0 scale-100 opacity-100"
            : "pointer-events-none -translate-y-1.5 scale-95 opacity-0"
        )}
      >
        {/* Subtle metallic top accent line */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-4 top-0 h-px bg-gradient-to-r from-transparent via-[#BEFF46]/45 to-transparent"
        />

        {SUPPORTED_LOCALES.map((locale) => {
          const isActive = locale === currentLocale;
          return (
            <button
              key={locale}
              type="button"
              role="option"
              aria-selected={isActive}
              tabIndex={open ? 0 : -1}
              lang={locale}
              onClick={() => handleSelect(locale)}
              aria-label={`${siteConfig.localeLabels[locale]} — ${siteConfig.localeNames[locale]}`}
              className={cn(
                "flex w-full items-center justify-between gap-3 rounded-lg px-2.5 py-2 text-left transition-colors duration-150 cursor-pointer",
                isActive
                  ? "bg-[#BEFF46]/[0.1] text-[#FFFFFF]"
                  : "text-[#D4D6DE] hover:bg-white/[0.06] hover:text-[#FFFFFF]"
              )}
            >
              <span className="flex items-center gap-2.5">
                <Image
                  src={FLAG_ASSETS[locale]}
                  alt=""
                  width={18}
                  height={12}
                  unoptimized
                  className="h-[12px] w-[18px] shrink-0 rounded-[2px] object-cover ring-1 ring-white/20"
                />
                <span className="text-[13px] font-medium">{siteConfig.localeNames[locale]}</span>
                <span className="font-mono text-[11px] font-medium text-[#9A9AA3]">
                  {siteConfig.localeLabels[locale]}
                </span>
              </span>

              {isActive ? (
                <Check className="h-3.5 w-3.5 shrink-0 text-[#BEFF46]" aria-hidden="true" />
              ) : null}
            </button>
          );
        })}
      </div>
    </div>
  );
}
