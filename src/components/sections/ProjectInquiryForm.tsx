"use client";

import { useState, type FormEvent } from "react";
import { ArrowRight, Check, CheckCircle2, Loader2, ShieldCheck } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { CAPABILITY_IDS } from "@/config/site";
import { cn } from "@/lib/utils";

export function ProjectInquiryForm() {
  const t = useTranslations("contact.form");
  const tCap = useTranslations("capabilities");
  const locale = useLocale();

  const budgetOptions = t.raw("budgetOptions") as string[];
  const timelineOptions = t.raw("timelineOptions") as string[];

  const [selectedServices, setSelectedServices] = useState<string[]>([]);
  const [budget, setBudget] = useState("");
  const [timeline, setTimeline] = useState("");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [company, setCompany] = useState("");
  const [message, setMessage] = useState("");
  const [website, setWebsite] = useState(""); // honeypot
  const [status, setStatus] = useState<"idle" | "submitting" | "success" | "error">("idle");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const serviceOptions = [
    ...CAPABILITY_IDS.map((id) => tCap(`categories.${id}.title`)),
    t("serviceCustom"),
  ];

  function toggleService(label: string) {
    setSelectedServices((prev) =>
      prev.includes(label) ? prev.filter((item) => item !== label) : [...prev, label]
    );
  }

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
          company: company.trim(),
          services:
            selectedServices.length > 0 ? selectedServices : [t("serviceCustom")],
          budget,
          timeline,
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
      setSelectedServices([]);
      setBudget("");
      setTimeline("");
      setName("");
      setEmail("");
      setCompany("");
      setMessage("");
    } catch {
      setErrorMessage(t("errorGeneric"));
      setStatus("error");
    }
  }

  return (
    <div className="relative overflow-hidden rounded-2xl border border-white/[0.11] bg-[#0D0F12]/95 p-6 shadow-[0_24px_70px_-20px_rgba(0,0,0,0.9),inset_0_1px_0_rgba(255,255,255,0.07)] backdrop-blur-xl sm:p-8 lg:p-9">
      {/* Subtle metallic & electric-lime top specular edge */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-10 top-0 h-px bg-gradient-to-r from-transparent via-white/[0.2] to-transparent"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-[30%] top-0 h-px bg-gradient-to-r from-transparent via-[#BEFF46]/55 to-transparent"
      />

      {status === "success" ? (
        <div role="status" className="py-10 text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl border border-[#BEFF46]/35 bg-[#BEFF46]/10 text-[#BEFF46] shadow-[0_0_32px_-4px_rgba(190,255,70,0.45)]">
            <CheckCircle2 className="h-7 w-7" aria-hidden="true" />
          </div>
          <h2 className="mt-5 font-display text-2xl font-bold tracking-[-0.03em] text-[#F5F5F5]">
            {t("successTitle")}
          </h2>
          <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-[#A1A1AA]">
            {t("successBody")}
          </p>
          <button
            type="button"
            onClick={() => setStatus("idle")}
            className="mt-7 inline-flex h-11 items-center justify-center rounded-xl border border-[#303438] bg-[#14171B] px-6 text-sm font-medium text-[#F5F5F5] transition-colors hover:border-[#BEFF46]/60 hover:text-[#BEFF46] cursor-pointer"
          >
            {t("sendAnother")}
          </button>
        </div>
      ) : (
        <form onSubmit={handleSubmit} noValidate className="space-y-8">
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

          {/* STEP 01: Interactive Multi-Select Service Pills */}
          <div>
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <p className="font-mono text-xs font-medium tracking-[0.14em] text-[#BEFF46] uppercase">
                {t("step01Label")}
              </p>
              <span className="text-xs text-[#7E828C]">{t("step01Hint")}</span>
            </div>

            <div className="mt-3.5 flex flex-wrap gap-2">
              {serviceOptions.map((label) => {
                const active = selectedServices.includes(label);
                return (
                  <button
                    key={label}
                    type="button"
                    aria-pressed={active}
                    onClick={() => toggleService(label)}
                    className={cn(
                      "inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-2 text-[13px] font-medium transition-all duration-150 cursor-pointer",
                      active
                        ? "border-[#BEFF46]/80 bg-[#BEFF46]/[0.14] text-[#BEFF46] shadow-[0_0_20px_-6px_rgba(190,255,70,0.55)]"
                        : "border-white/[0.09] bg-white/[0.025] text-[#C8CBD3] hover:border-white/[0.22] hover:bg-white/[0.05] hover:text-[#FFFFFF]"
                    )}
                  >
                    {active ? <Check className="h-3.5 w-3.5 shrink-0" aria-hidden="true" /> : null}
                    <span>{label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="h-px bg-white/[0.07]" aria-hidden="true" />

          {/* STEP 02: Budget & Timeline Pills */}
          <div className="space-y-4">
            <p className="font-mono text-xs font-medium tracking-[0.14em] text-[#BEFF46] uppercase">
              {t("step02Label")}
            </p>

            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
              <div>
                <span className="mb-2 block text-xs font-medium text-[#A1A1AA]">
                  {t("budgetLabel")}
                </span>
                <div className="flex flex-wrap gap-2">
                  {budgetOptions.map((opt) => {
                    const active = budget === opt;
                    return (
                      <button
                        key={opt}
                        type="button"
                        aria-pressed={active}
                        onClick={() => setBudget(active ? "" : opt)}
                        className={cn(
                          "rounded-lg border px-3 py-1.5 text-xs font-medium transition-all cursor-pointer",
                          active
                            ? "border-[#BEFF46]/80 bg-[#BEFF46]/[0.14] text-[#BEFF46]"
                            : "border-white/[0.09] bg-white/[0.025] text-[#C8CBD3] hover:border-white/[0.22] hover:text-[#FFFFFF]"
                        )}
                      >
                        {opt}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <span className="mb-2 block text-xs font-medium text-[#A1A1AA]">
                  {t("timelineLabel")}
                </span>
                <div className="flex flex-wrap gap-2">
                  {timelineOptions.map((opt) => {
                    const active = timeline === opt;
                    return (
                      <button
                        key={opt}
                        type="button"
                        aria-pressed={active}
                        onClick={() => setTimeline(active ? "" : opt)}
                        className={cn(
                          "rounded-lg border px-3 py-1.5 text-xs font-medium transition-all cursor-pointer",
                          active
                            ? "border-[#BEFF46]/80 bg-[#BEFF46]/[0.14] text-[#BEFF46]"
                            : "border-white/[0.09] bg-white/[0.025] text-[#C8CBD3] hover:border-white/[0.22] hover:text-[#FFFFFF]"
                        )}
                      >
                        {opt}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>

          <div className="h-px bg-white/[0.07]" aria-hidden="true" />

          {/* STEP 03: Contact Details & Brief */}
          <div className="space-y-4">
            <p className="font-mono text-xs font-medium tracking-[0.14em] text-[#BEFF46] uppercase">
              {t("step03Label")}
            </p>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="inquiry-name"
                  className="mb-1.5 block text-xs font-medium text-[#D4D6DE]"
                >
                  {t("nameLabel")} <span className="text-[#BEFF46]">*</span>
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
                  className="h-11 w-full rounded-xl border border-white/[0.1] bg-[#08090B] px-3.5 text-sm text-[#F5F5F5] placeholder:text-[#5C606B] transition-colors focus:border-[#BEFF46]/70 focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="inquiry-email"
                  className="mb-1.5 block text-xs font-medium text-[#D4D6DE]"
                >
                  {t("emailLabel")} <span className="text-[#BEFF46]">*</span>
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
                  className="h-11 w-full rounded-xl border border-white/[0.1] bg-[#08090B] px-3.5 text-sm text-[#F5F5F5] placeholder:text-[#5C606B] transition-colors focus:border-[#BEFF46]/70 focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="inquiry-company"
                className="mb-1.5 block text-xs font-medium text-[#D4D6DE]"
              >
                {t("companyLabel")}
              </label>
              <input
                id="inquiry-company"
                name="company"
                type="text"
                autoComplete="organization"
                value={company}
                onChange={(e) => setCompany(e.target.value)}
                placeholder={t("companyPlaceholder")}
                className="h-11 w-full rounded-xl border border-white/[0.1] bg-[#08090B] px-3.5 text-sm text-[#F5F5F5] placeholder:text-[#5C606B] transition-colors focus:border-[#BEFF46]/70 focus:outline-none"
              />
            </div>

            <div>
              <div className="mb-1.5 flex items-center justify-between">
                <label
                  htmlFor="inquiry-message"
                  className="block text-xs font-medium text-[#D4D6DE]"
                >
                  {t("messageLabel")} <span className="text-[#BEFF46]">*</span>
                </label>
                <span className="font-mono text-[11px] text-[#666A73]">
                  {message.length}/4000
                </span>
              </div>
              <textarea
                id="inquiry-message"
                name="message"
                rows={5}
                maxLength={4000}
                required
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder={t("messagePlaceholder")}
                className="w-full resize-y rounded-xl border border-white/[0.1] bg-[#08090B] px-3.5 py-3 text-sm leading-relaxed text-[#F5F5F5] placeholder:text-[#5C606B] transition-colors focus:border-[#BEFF46]/70 focus:outline-none"
              />
            </div>
          </div>

          {status === "error" && errorMessage ? (
            <p
              role="alert"
              className="rounded-xl border border-red-500/35 bg-red-500/10 px-4 py-3 text-sm text-red-300"
            >
              {errorMessage}
            </p>
          ) : null}

          <div className="flex flex-col gap-4 border-t border-white/[0.07] pt-5 sm:flex-row sm:items-center sm:justify-between">
            <p className="inline-flex items-center gap-2 text-xs text-[#8A8E98]">
              <ShieldCheck className="h-4 w-4 shrink-0 text-[#BEFF46]/80" aria-hidden="true" />
              <span>{t("privacyNote")}</span>
            </p>

            <button
              type="submit"
              disabled={status === "submitting"}
              className="group inline-flex h-12 shrink-0 items-center justify-center gap-2.5 rounded-xl bg-[#BEFF46] px-7 text-sm font-semibold text-[#08090A] shadow-[0_0_32px_-4px_rgba(190,255,70,0.5)] transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#D0FF78] hover:shadow-[0_0_40px_-2px_rgba(190,255,70,0.65)] disabled:pointer-events-none disabled:opacity-60 cursor-pointer"
            >
              {status === "submitting" ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                  <span>{t("sending")}</span>
                </>
              ) : (
                <>
                  <span>{t("submit")}</span>
                  <ArrowRight
                    className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5"
                    aria-hidden="true"
                  />
                </>
              )}
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
