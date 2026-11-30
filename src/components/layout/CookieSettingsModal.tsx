"use client";

import { useEffect } from "react";
import { ShieldCheck, X } from "lucide-react";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/Button";

interface CookieSettingsModalProps {
  open: boolean;
  onClose: () => void;
}

export function CookieSettingsModal({ open, onClose }: CookieSettingsModalProps) {
  const t = useTranslations("cookies");

  useEffect(() => {
    if (!open) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="cookie-settings-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg rounded-2xl border border-[#26282A] bg-[#111214] p-6 shadow-2xl sm:p-8"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#26282A] bg-[#18191B] text-[#BEFF46]">
              <ShieldCheck className="h-5 w-5" aria-hidden="true" />
            </div>
            <h2
              id="cookie-settings-title"
              className="font-display text-xl font-semibold text-[#F5F5F5]"
            >
              {t("title")}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={t("close")}
            className="rounded-lg p-1.5 text-[#A1A1AA] transition-colors hover:bg-[#18191B] hover:text-[#F5F5F5] cursor-pointer"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <p className="mt-4 text-sm leading-relaxed text-[#A1A1AA]">{t("description")}</p>

        <div className="mt-6 rounded-xl border border-[#26282A] bg-[#18191B]/80 p-4">
          <div className="flex items-center justify-between gap-3">
            <h3 className="font-medium text-sm text-[#F5F5F5]">{t("essentialTitle")}</h3>
            <span className="rounded-full border border-[#BEFF46]/30 bg-[#BEFF46]/10 px-2.5 py-0.5 font-mono text-[11px] font-medium text-[#BEFF46]">
              {t("alwaysActive")}
            </span>
          </div>
          <p className="mt-2 text-xs leading-relaxed text-[#A1A1AA]">{t("essentialDescription")}</p>
        </div>

        <div className="mt-6 flex justify-end gap-3">
          <Button variant="secondary" size="sm" onClick={onClose}>
            {t("close")}
          </Button>
          <Button variant="primary" size="sm" onClick={onClose}>
            {t("save")}
          </Button>
        </div>
      </div>
    </div>
  );
}
