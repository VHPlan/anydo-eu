import type { Metadata } from "next";
import { ArrowLeft } from "lucide-react";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { siteConfig } from "@/config/site";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "metadata" });
  const baseUrl = siteConfig.siteUrl.replace(/\/$/, "");
  const canonicalUrl = `${baseUrl}/${locale}/terms`;
  const title = t("termsTitle");
  const description = t("termsDescription");

  return {
    title,
    description,
    alternates: {
      canonical: canonicalUrl,
      languages: {
        en: `${baseUrl}/en/terms`,
        de: `${baseUrl}/de/terms`,
        ro: `${baseUrl}/ro/terms`,
        "x-default": `${baseUrl}/en/terms`,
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

interface TermsSection {
  heading: string;
  body: string;
}

export default async function TermsPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);

  const t = await getTranslations({ locale, namespace: "legal" });
  const sections = t.raw("terms.sections") as TermsSection[];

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
          {t("terms.label")}
        </p>
        <h1 className="font-display text-3xl font-bold tracking-[-0.03em] text-[#F5F5F5] sm:text-5xl">
          {t("terms.title")}
        </h1>
        <p className="text-base leading-relaxed text-[#A1A1AA]">{t("terms.intro")}</p>
      </header>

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
