import type { Metadata } from "next";
import { ArrowLeft, Clock, Mail } from "lucide-react";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { getDirectContact, siteConfig } from "@/config/site";
import { ProjectInquiryForm } from "@/components/sections/ProjectInquiryForm";
import { EmailActionLink } from "@/components/ui/EmailActionLink";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "metadata" });
  const baseUrl = siteConfig.siteUrl.replace(/\/$/, "");
  const canonicalUrl = `${baseUrl}/${locale}/request`;
  const title = t("requestTitle");
  const description = t("requestDescription");

  return {
    title,
    description,
    alternates: {
      canonical: canonicalUrl,
      languages: {
        en: `${baseUrl}/en/request`,
        de: `${baseUrl}/de/request`,
        ro: `${baseUrl}/ro/request`,
        "x-default": `${baseUrl}/en/request`,
      },
    },
    openGraph: {
      type: "website",
      locale: locale === "de" ? "de_DE" : locale === "ro" ? "ro_RO" : "en_US",
      url: canonicalUrl,
      siteName: siteConfig.brandName,
      title,
      description,
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
    },
  };
}

interface ProcessStep {
  num: string;
  title: string;
  body: string;
}

export default async function RequestProjectPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);

  const tContact = await getTranslations({ locale, namespace: "contact" });
  const tForm = await getTranslations({ locale, namespace: "contact.form" });
  const tLegal = await getTranslations({ locale, namespace: "legal" });
  const processSteps = tForm.raw("processSteps") as ProcessStep[];
  const contact = getDirectContact();

  return (
    <section className="relative overflow-x-clip bg-[#08090A] py-6 sm:py-12 lg:py-20">
      {/* Lightweight CSS radial-gradient ambient studio lighting (zero GPU blur cost) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(ellipse 65% 42% at 32% 0%, rgba(190, 255, 70, 0.08) 0%, transparent 70%), radial-gradient(ellipse 55% 40% at 88% 100%, rgba(190, 255, 70, 0.045) 0%, transparent 72%)",
        }}
      />

      <div className="relative z-10 mx-auto max-w-[1440px] px-4 sm:px-[4.5%]">
        <Link
          href="/"
          className="inline-flex items-center gap-2 font-mono text-xs text-[#A1A1AA] transition-colors hover:text-[#BEFF46]"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          <span>{tLegal("backHome")}</span>
        </Link>

        <div className="mt-5 grid grid-cols-1 gap-6 sm:mt-8 sm:gap-8 lg:grid-cols-12 lg:grid-rows-[auto_1fr] lg:items-start lg:gap-x-12 lg:gap-y-8 xl:gap-x-16">
          {/* Header & Response Badge: Top on mobile, Top-Left on desktop */}
          <div className="space-y-4 sm:space-y-6 lg:col-span-5 lg:col-start-1 lg:row-start-1">
            <header className="space-y-3 sm:space-y-4">
              <div className="flex items-center gap-3">
                <span className="h-px w-6 bg-[#BEFF46]" aria-hidden="true" />
                <p className="font-mono text-xs font-medium tracking-[0.2em] text-[#BEFF46] uppercase">
                  {tForm("pageLabel")}
                </p>
              </div>

              <h1 className="font-display text-[2rem] leading-[1.03] font-bold tracking-[-0.04em] text-[#F5F5F5] sm:text-5xl xl:text-[3.4rem]">
                <span className="block">{tContact("headingLine1")}</span>
                <span className="mt-0.5 block text-[#BEFF46]">{tContact("headingLine2")}</span>
              </h1>

              <p className="max-w-lg text-[14.5px] leading-[1.6] text-[#B4B7C2] sm:text-[15px] sm:leading-[1.68]">
                {tForm("pageSubtitle")}
              </p>
            </header>

            {/* Response Time Pill */}
            <div className="inline-flex items-center gap-2 rounded-full border border-[#BEFF46]/25 bg-[#BEFF46]/[0.06] px-3.5 py-1.5 text-xs font-medium text-[#D9FF91] sm:gap-2.5 sm:px-4 sm:py-2">
              <span className="relative flex h-2 w-2 shrink-0" aria-hidden="true">
                <span className="hidden sm:inline-flex absolute h-full w-full animate-ping rounded-full bg-[#BEFF46] opacity-75" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-[#BEFF46]" />
              </span>
              <Clock className="h-3.5 w-3.5 shrink-0 text-[#BEFF46]" aria-hidden="true" />
              <span>{tForm("responseBadge")}</span>
            </div>
          </div>

          {/* Interactive Studio Brief Card: Immediately visible after header on mobile, Right column on desktop */}
          <div className="lg:col-span-7 lg:col-start-6 lg:row-span-2 lg:row-start-1">
            <ProjectInquiryForm />
          </div>

          {/* 3-Step Process Breakdown & Direct Email: Below form on mobile, Below header in left rail on desktop */}
          <div className="space-y-6 lg:col-span-5 lg:col-start-1 lg:row-start-2">
            <div className="border-t border-white/[0.08] pt-6">
              <p className="font-mono text-[11px] font-medium tracking-[0.18em] text-[#8A8E98] uppercase">
                {tForm("processTitle")}
              </p>
              <ol className="mt-4 space-y-4 sm:space-y-5">
                {processSteps.map((step) => (
                  <li key={step.num} className="flex items-start gap-4">
                    <span className="mt-0.5 font-mono text-xs font-semibold text-[#BEFF46]">
                      {step.num}
                    </span>
                    <div>
                      <h2 className="font-display text-[15px] font-semibold text-[#F5F5F5]">
                        {step.title}
                      </h2>
                      <p className="mt-0.5 text-[13.5px] leading-relaxed text-[#9A9DA8]">
                        {step.body}
                      </p>
                    </div>
                  </li>
                ))}
              </ol>
            </div>

            {/* Direct Email Fallback */}
            {contact.emailDisplay ? (
              <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 rounded-xl border border-white/[0.08] bg-white/[0.02] px-4 py-3.5">
                <span className="text-xs text-[#9A9DA8]">{tForm("directEmailLabel")}</span>
                <EmailActionLink
                  contact={contact}
                  subject={tContact("emailSubject")}
                  className="inline-flex items-center gap-2 font-mono text-xs font-medium text-[#F5F5F5] transition-colors hover:text-[#BEFF46]"
                >
                  <Mail className="h-3.5 w-3.5 shrink-0 text-[#BEFF46]" aria-hidden="true" />
                  <span className="break-all">{contact.emailDisplay}</span>
                </EmailActionLink>
              </div>
            ) : null}
          </div>
        </div>
      </div>
    </section>
  );
}
