"use client";

import { useState, type FormEvent } from "react";
import { CheckCircle2, Loader2, Send } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { CAPABILITY_IDS } from "@/config/site";

export function ProjectInquiryForm() {
  const t = useTranslations("contact.form");
  const tCap = useTranslations("capabilities");
  const locale = useLocale();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [service, setService] = useState("");
  const [message, setMessage] = useState("");
  const [website, setWebsite] = useState(""); // honeypot
  const [status, setStatus] = useState<"idle" | "submitting" | "success" | "error">("idle");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const serviceOptions = [
    ...CAPABILITY_IDS.map((id) => ({
      value: tCap(`categories.${id}.title`),
      label: tCap(`categories.${id}.title`),
    })),
    { value: t("serviceCustom"), label: t("serviceCustom") },
  ];

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setErrorMessage(null);

    if (name.trim().length < 2) {
      setErrorMessage(t("errorInvalidName"));
      setStatus("error");
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setErrorMessage(t("errorInvalidEmail"));
      setStatus("error");
      return;
    }

    if (message.trim().length < 10) {
      setErrorMessage(t("errorInvalidMessage"));
      setStatus("error");
      return;
    }

    setStatus("submitting");

    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim(),
          email: email.trim(),
          service: service || t("serviceCustom"),
          message: message.trim(),
          locale,
          website,
        }),
      });

      const data = (await response.json().catch(() => ({}))) as {
        ok?: boolean;
        code?: string;
      };

      if (!response.ok || !data.ok) {
        if (data.code === "INVALID_NAME") setErrorMessage(t("errorInvalidName"));
        else if (data.code === "INVALID_EMAIL") setErrorMessage(t("errorInvalidEmail"));
        else if (data.code === "INVALID_MESSAGE") setErrorMessage(t("errorInvalidMessage"));
        else if (data.code === "RATE_LIMITED") setErrorMessage(t("errorRateLimited"));
        else setErrorMessage(t("errorGeneric"));
        setStatus("error");
        return;
      }

      setStatus("success");
      setName("");
      setEmail("");
      setService("");
      setMessage("");
    } catch {
      setErrorMessage(t("errorGeneric"));
      setStatus("error");
    }
  }

  return (
    <div className="mt-6 rounded-xl border border-[#26282A] bg-[#101214]/92 p-5 backdrop-blur-md sm:p-7">
      <div className="mb-5">
        <h3 className="font-display text-lg font-semibold tracking-[-0.02em] text-[#F5F5F5] sm:text-xl">
          {t("title")}
        </h3>
        <p className="mt-1 text-sm text-[#A1A1AA]">{t("subtitle")}</p>
      </div>

      {status === "success" ? (
        <div
          role="status"
          className="flex flex-col items-start gap-4 rounded-xl border border-[#BEFF46]/35 bg-[#BEFF46]/[0.06] p-5 sm:flex-row sm:items-center sm:justify-between"
        >
          <div className="flex items-start gap-3">
            <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-[#BEFF46]" aria-hidden="true" />
            <div>
              <p className="font-display text-base font-semibold text-[#F5F5F5]">
                {t("successTitle")}
              </p>
              <p className="mt-0.5 text-sm text-[#C4C6CE]">{t("successBody")}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setStatus("idle")}
            className="shrink-0 rounded-lg border border-[#303438] bg-[#14161A] px-4 py-2 text-xs font-medium text-[#F5F5F5] transition-colors hover:border-[#BEFF46]/60 hover:text-[#BEFF46] cursor-pointer"
          >
            {t("sendAnother")}
          </button>
        </div>
      ) : (
        <form onSubmit={handleSubmit} noValidate className="space-y-4">
          {/* Invisible honeypot for bots */}
          <div className="sr-only" aria-hidden="true">
            <label htmlFor="inquiry-website">Website</label>
            <input
              id="inquiry-website"
              name="website"
              type="text"
              tabIndex={-1}
              autoComplete="off"
              value={website}
              onChange={(e) => setWebsite(e.target.value)}
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="inquiry-name"
                className="mb-1.5 block text-xs font-medium tracking-[0.06em] text-[#D4D6DE] uppercase"
              >
                {t("nameLabel")} *
              </label>
              <input
                id="inquiry-name"
                name="name"
                type="text"
                required
                autoComplete="name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder={t("namePlaceholder")}
                className="h-11 w-full rounded-lg border border-[#2B2E33] bg-[#0B0C0E] px-3.5 text-sm text-[#F5F5F5] placeholder:text-[#666972] transition-colors focus:border-[#BEFF46]/70 focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="inquiry-email"
                className="mb-1.5 block text-xs font-medium tracking-[0.06em] text-[#D4D6DE] uppercase"
              >
                {t("emailLabel")} *
              </label>
              <input
                id="inquiry-email"
                name="email"
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder={t("emailPlaceholder")}
                className="h-11 w-full rounded-lg border border-[#2B2E33] bg-[#0B0C0E] px-3.5 text-sm text-[#F5F5F5] placeholder:text-[#666972] transition-colors focus:border-[#BEFF46]/70 focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="inquiry-service"
              className="mb-1.5 block text-xs font-medium tracking-[0.06em] text-[#D4D6DE] uppercase"
            >
              {t("serviceLabel")}
            </label>
            <select
              id="inquiry-service"
              name="service"
              value={service}
              onChange={(e) => setService(e.target.value)}
              className="h-11 w-full rounded-lg border border-[#2B2E33] bg-[#0B0C0E] px-3.5 text-sm text-[#F5F5F5] transition-colors focus:border-[#BEFF46]/70 focus:outline-none"
            >
              <option value="">{t("servicePlaceholder")}</option>
              {serviceOptions.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="inquiry-message"
              className="mb-1.5 block text-xs font-medium tracking-[0.06em] text-[#D4D6DE] uppercase"
            >
              {t("messageLabel")} *
            </label>
            <textarea
              id="inquiry-message"
              name="message"
              rows={4}
              required
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder={t("messagePlaceholder")}
              className="w-full resize-y rounded-lg border border-[#2B2E33] bg-[#0B0C0E] px-3.5 py-2.5 text-sm leading-relaxed text-[#F5F5F5] placeholder:text-[#666972] transition-colors focus:border-[#BEFF46]/70 focus:outline-none"
            />
          </div>

          {status === "error" && errorMessage ? (
            <p
              role="alert"
              className="rounded-lg border border-red-500/35 bg-red-500/10 px-3.5 py-2.5 text-sm text-red-300"
            >
              {errorMessage}
            </p>
          ) : null}

          <div className="flex justify-end pt-1">
            <button
              type="submit"
              disabled={status === "submitting"}
              className="inline-flex h-11 items-center justify-center gap-2 rounded-lg bg-[#BEFF46] px-6 text-sm font-semibold text-[#08090A] shadow-[0_8px_24px_rgba(190,255,70,0.22)] transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#D0FF78] disabled:pointer-events-none disabled:opacity-60 cursor-pointer"
            >
              {status === "submitting" ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                  <span>{t("sending")}</span>
                </>
              ) : (
                <>
                  <Send className="h-4 w-4" aria-hidden="true" />
                  <span>{t("submit")}</span>
                </>
              )}
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
