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

  return {
    title: t("requestTitle"),
    description: t("requestDescription"),
    alternates: {
      canonical: `${baseUrl}/${locale}/request`,
      languages: {
        en: `${baseUrl}/en/request`,
        de: `${baseUrl}/de/request`,
        ro: `${baseUrl}/ro/request`,
      },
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
    <section className="relative overflow-hidden bg-[#08090A] py-10 sm:py-14 lg:py-20">
      {/* Ambient studio lighting */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 left-[18%] h-[420px] w-[620px] rounded-full bg-[#BEFF46]/[0.065] blur-[130px]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute right-[8%] bottom-0 h-[360px] w-[520px] rounded-full bg-[#BEFF46]/[0.04] blur-[120px]"
      />

      <div className="relative z-10 mx-auto max-w-[1440px] px-5 sm:px-[4.5%]">
        <Link
          href="/"
          className="inline-flex items-center gap-2 font-mono text-xs text-[#A1A1AA] transition-colors hover:text-[#BEFF46]"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          <span>{tLegal("backHome")}</span>
        </Link>

        <div className="mt-8 grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-start lg:gap-12 xl:gap-16">
          {/* Left Editorial Context & Process Rail */}
          <div className="space-y-8 lg:sticky lg:top-28 lg:col-span-5">
            <header className="space-y-4">
              <div className="flex items-center gap-3">
                <span className="h-px w-6 bg-[#BEFF46]" aria-hidden="true" />
                <p className="font-mono text-xs font-medium tracking-[0.2em] text-[#BEFF46] uppercase">
                  {tForm("pageLabel")}
                </p>
              </div>

              <h1 className="font-display text-4xl leading-[1.02] font-bold tracking-[-0.04em] text-[#F5F5F5] sm:text-5xl xl:text-[3.4rem]">
                <span className="block">{tContact("headingLine1")}</span>
                <span className="mt-0.5 block text-[#BEFF46]">{tContact("headingLine2")}</span>
              </h1>

              <p className="max-w-lg text-[15px] leading-[1.68] text-[#B4B7C2]">
                {tForm("pageSubtitle")}
              </p>
            </header>

            {/* Response Time Pill */}
            <div className="inline-flex items-center gap-2.5 rounded-full border border-[#BEFF46]/25 bg-[#BEFF46]/[0.06] px-4 py-2 text-xs font-medium text-[#D9FF91]">
              <span className="relative flex h-2 w-2" aria-hidden="true">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#BEFF46] opacity-75" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-[#BEFF46]" />
              </span>
              <Clock className="h-3.5 w-3.5 text-[#BEFF46]" aria-hidden="true" />
              <span>{tForm("responseBadge")}</span>
            </div>

            {/* 3-Step Process Breakdown */}
            <div className="border-t border-white/[0.08] pt-6">
              <p className="font-mono text-[11px] font-medium tracking-[0.18em] text-[#8A8E98] uppercase">
                {tForm("processTitle")}
              </p>
              <ol className="mt-4 space-y-5">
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
              <div className="flex items-center justify-between gap-4 rounded-xl border border-white/[0.08] bg-white/[0.02] px-4 py-3.5">
                <span className="text-xs text-[#9A9DA8]">{tForm("directEmailLabel")}</span>
                <EmailActionLink
                  contact={contact}
                  subject={tContact("emailSubject")}
                  className="inline-flex items-center gap-2 font-mono text-xs font-medium text-[#F5F5F5] transition-colors hover:text-[#BEFF46]"
                >
                  <Mail className="h-3.5 w-3.5 text-[#BEFF46]" aria-hidden="true" />
                  <span>{contact.emailDisplay}</span>
                </EmailActionLink>
              </div>
            ) : null}
          </div>

          {/* Right Interactive Studio Brief Card */}
          <div className="lg:col-span-7">
            <ProjectInquiryForm />
          </div>
        </div>
      </div>
    </section>
  );
}
