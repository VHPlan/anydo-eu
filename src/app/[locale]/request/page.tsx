import type { Metadata } from "next";
import { ArrowLeft } from "lucide-react";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { siteConfig } from "@/config/site";
import { ProjectInquiryForm } from "@/components/sections/ProjectInquiryForm";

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

export default async function RequestProjectPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);

  const tContact = await getTranslations({ locale, namespace: "contact" });
  const tLegal = await getTranslations({ locale, namespace: "legal" });

  return (
    <section className="relative overflow-hidden bg-[#08090A] py-12 sm:py-16 lg:py-20">
      {/* Subtle atmospheric electric-lime glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-0 left-1/2 h-[340px] w-[680px] -translate-x-1/2 rounded-full bg-[#BEFF46]/[0.07] blur-[110px]"
      />

      <div className="relative z-10 mx-auto max-w-3xl px-5 sm:px-6 lg:px-8">
        <Link
          href="/"
          className="inline-flex items-center gap-2 font-mono text-xs text-[#A1A1AA] transition-colors hover:text-[#BEFF46]"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          <span>{tLegal("backHome")}</span>
        </Link>

        <header className="mt-7 space-y-3">
          <div className="flex items-center gap-3">
            <span className="h-px w-6 bg-[#BEFF46]" aria-hidden="true" />
            <p className="font-mono text-xs font-medium tracking-[0.2em] text-[#BEFF46] uppercase">
              {tContact("label")}
            </p>
          </div>
          <h1 className="font-display text-3xl leading-[1.04] font-bold tracking-[-0.038em] text-[#F5F5F5] sm:text-5xl">
            <span>{tContact("headingLine1")} </span>
            <span className="text-[#BEFF46]">{tContact("headingLine2")}</span>
          </h1>
        </header>

        <div className="mt-8">
          <ProjectInquiryForm />
        </div>
      </div>
    </section>
  );
}
