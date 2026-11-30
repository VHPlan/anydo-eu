"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { ArrowUpRight, Check, Copy, Mail, X } from "lucide-react";
import { useTranslations } from "next-intl";
import type { DirectContactConfig } from "@/config/site";
import { buildEmailHref, buildGmailComposeHref } from "@/lib/contact-links";

interface EmailContactModalProps {
  open: boolean;
  onClose: () => void;
  contact: DirectContactConfig;
  subject: string;
}

export function EmailContactModal({
  open,
  onClose,
  contact,
  subject,
}: EmailContactModalProps) {
  const t = useTranslations("contact.emailModal");
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!open) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [open, onClose]);

  if (!open || !contact.emailDisplay || typeof document === "undefined") {
    return null;
  }

  const emailAddress = contact.emailDisplay;
  const mailtoHref = buildEmailHref(contact, subject);
  const gmailHref = buildGmailComposeHref(contact, subject);

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(emailAddress);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      const textarea = document.createElement("textarea");
      textarea.value = emailAddress;
      textarea.style.position = "fixed";
      textarea.style.opacity = "0";
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand("copy");
      document.body.removeChild(textarea);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    }
  }

  return createPortal(
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="email-contact-modal-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md rounded-2xl border border-[#26282A] bg-[#111214] p-6 shadow-2xl sm:p-7"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#26282A] bg-[#18191B] text-[#BEFF46]">
              <Mail className="h-5 w-5" aria-hidden="true" />
            </div>
            <h2
              id="email-contact-modal-title"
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

        <p className="mt-3.5 text-sm leading-relaxed text-[#A1A1AA]">
          {t("description")}
        </p>

        {/* Copyable Email Address Bar */}
        <div className="mt-5 flex items-center justify-between gap-3 rounded-xl border border-[#26282A] bg-[#18191B]/90 px-4 py-3">
          <span className="truncate font-mono text-sm font-medium text-[#F5F5F5] select-all">
            {emailAddress}
          </span>
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-[#303438] bg-[#101214] px-3 py-1.5 text-xs font-medium text-[#F5F5F5] transition-colors hover:border-[#BEFF46]/60 hover:text-[#BEFF46] cursor-pointer"
          >
            {copied ? (
              <>
                <Check className="h-3.5 w-3.5 text-[#BEFF46]" aria-hidden="true" />
                <span className="text-[#BEFF46]">{t("copied")}</span>
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{t("copy")}</span>
              </>
            )}
          </button>
        </div>

        {/* Direct Actions */}
        <div className="mt-5 flex flex-col gap-2.5">
          {gmailHref ? (
            <a
              href={gmailHref}
              target="_blank"
              rel="noopener noreferrer"
              onClick={onClose}
              className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-[#BEFF46] px-4 text-sm font-semibold text-[#08090A] transition-all hover:bg-[#D0FF78]"
            >
              <span>{t("openGmail")}</span>
              <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
            </a>
          ) : null}

          <a
            href={mailtoHref}
            onClick={onClose}
            className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-lg border border-[#303438] bg-[#18191B] px-4 text-sm font-medium text-[#F5F5F5] transition-colors hover:border-[#BEFF46]/60 hover:bg-[#1E2024]"
          >
            <Mail className="h-4 w-4 text-[#D4D6DE]" aria-hidden="true" />
            <span>{t("openMailApp")}</span>
          </a>
        </div>
      </div>
    </div>,
    document.body
  );
}
