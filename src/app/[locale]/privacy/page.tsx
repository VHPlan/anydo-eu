import type { Metadata } from "next";
import { ArrowLeft, AlertTriangle } from "lucide-react";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { getLegalConfig, siteConfig } from "@/config/site";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "metadata" });
  const baseUrl = siteConfig.siteUrl.replace(/\/$/, "");
  const canonicalUrl = `${baseUrl}/${locale}/privacy`;
  const title = t("privacyTitle");
  const description = t("privacyDescription");

  return {
    title,
    description,
    alternates: {
      canonical: canonicalUrl,
      languages: {
        en: `${baseUrl}/en/privacy`,
        de: `${baseUrl}/de/privacy`,
        ro: `${baseUrl}/ro/privacy`,
        "x-default": `${baseUrl}/en/privacy`,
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

interface LegalSection {
  heading: string;
  body: string;
}

export default async function PrivacyPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);

  const t = await getTranslations({ locale, namespace: "legal" });
  const sections = t.raw("privacy.sections") as LegalSection[];
  const legalConfig = getLegalConfig();

  return (
    <article className="mx-auto max-w-4xl px-4 py-16 sm:px-6 sm:py-24 lg:px-8">
      <Link
        href="/"
        className="inline-flex items-center gap-2 font-mono text-xs text-[#A1A1AA] transition-colors hover:text-[#BEFF46]"
      >
        <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
        <span>{t("backHome")}</span>
      </Link>

      <header className="mt-8 space-y-4 border-b border-[#26282A] pb-8">
        <p className="font-mono text-xs tracking-[0.2em] text-[#BEFF46] uppercase">
          {t("privacy.label")}
        </p>
        <h1 className="font-display text-3xl font-bold tracking-[-0.03em] text-[#F5F5F5] sm:text-5xl">
          {t("privacy.title")}
        </h1>
        <p className="text-base leading-relaxed text-[#A1A1AA]">{t("privacy.intro")}</p>
      </header>

      {!legalConfig.isComplete ? (
        <div className="mt-8 flex items-start gap-3 rounded-2xl border border-[#BEFF46]/35 bg-[#BEFF46]/[0.06] p-5">
          <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-[#BEFF46]" aria-hidden="true" />
          <div className="space-y-1 text-sm">
            <p className="font-semibold text-[#F5F5F5]">{t("incompleteNoticeTitle")}</p>
            <p className="text-[#A1A1AA]">{t("incompleteNoticeBody")}</p>
          </div>
        </div>
      ) : null}

      <div className="mt-10 space-y-8">
        {sections.map((section) => (
          <section key={section.heading} className="space-y-2.5">
            <h2 className="font-display text-xl font-semibold text-[#F5F5F5]">
              {section.heading}
            </h2>
            <p className="text-sm leading-relaxed text-[#A1A1AA] sm:text-base">{section.body}</p>
          </section>
        ))}
      </div>
    </article>
  );
}
