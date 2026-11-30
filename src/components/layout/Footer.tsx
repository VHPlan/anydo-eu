"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { Logo } from "@/components/ui/Logo";
import { CookieSettingsModal } from "./CookieSettingsModal";
import { siteConfig } from "@/config/site";

export function Footer() {
  const t = useTranslations("footer");
  const tA11y = useTranslations("a11y");
  const [cookieModalOpen, setCookieModalOpen] = useState(false);
  const currentYear = new Date().getFullYear();

  return (
    <footer className="relative overflow-hidden bg-[#060709]">
      {/* Subtle atmospheric dark-obsidian & lime rim glow matching reference footer */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 left-[12%] h-40 w-[340px] rounded-full bg-[#BEFF46]/[0.08] blur-[68px]"
      />

      <div className="relative z-10 mx-auto flex w-full max-w-[1640px] flex-col gap-5 px-5 py-8 sm:px-[4.5%] sm:py-9 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap items-center gap-x-7 gap-y-3">
          <Link href="/" className="inline-flex transition-opacity hover:opacity-90">
            <Logo size="md" className="text-[1.6rem]" />
          </Link>

          <span className="hidden h-4 w-px bg-white/[0.14] sm:inline-block" aria-hidden="true" />

          <nav
            aria-label={tA11y("footerNavigation")}
            className="flex flex-wrap items-center gap-x-6 gap-y-2 text-[13px] text-[#A1A1AA]"
          >
            <Link href="/privacy" className="transition-colors hover:text-[#F5F5F5]">
              {t("privacy")}
            </Link>
            <Link href="/legal" className="transition-colors hover:text-[#F5F5F5]">
              {t("legalNotice")}
            </Link>
            <Link href="/terms" className="transition-colors hover:text-[#F5F5F5]">
              {t("terms")}
            </Link>
            {siteConfig.features.enableCookieSettings ? (
              <button
                type="button"
                onClick={() => setCookieModalOpen(true)}
                className="transition-colors hover:text-[#F5F5F5] cursor-pointer"
              >
                {t("cookieSettings")}
              </button>
            ) : null}
          </nav>
        </div>

        <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
          <div className="flex items-center gap-3">
            <span className="h-px w-6 bg-[#BEFF46]/70" aria-hidden="true" />
            <span className="text-[13px] italic tracking-[0.02em] text-[#D4D6DE]">
              {t("tagline")}
            </span>
          </div>
          <span className="text-[13px] text-[#9A9AA3]">{t("copyright", { year: currentYear })}</span>
        </div>
      </div>

      <CookieSettingsModal open={cookieModalOpen} onClose={() => setCookieModalOpen(false)} />
    </footer>
  );
}
