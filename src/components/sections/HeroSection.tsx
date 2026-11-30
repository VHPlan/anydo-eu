import { ArrowRight, ArrowUpRight, Mail, MessageCircle } from "lucide-react";
import { useTranslations } from "next-intl";
import type { DirectContactConfig } from "@/config/site";
import { buildWhatsappHref } from "@/lib/contact-links";
import { EmailActionLink } from "@/components/ui/EmailActionLink";

interface HeroSectionProps {
  contact: DirectContactConfig;
}

function HeroArtwork({ className }: { className?: string }) {
  return (
    <picture className={className}>
      <source
        media="(max-width: 767px)"
        srcSet="/images/hero-cinematic-mobile.avif"
        type="image/avif"
      />
      <source
        media="(max-width: 767px)"
        srcSet="/images/hero-cinematic-mobile.webp"
        type="image/webp"
      />
      <source srcSet="/images/hero-cinematic.avif" type="image/avif" />
      <source srcSet="/images/hero-cinematic.webp" type="image/webp" />
      <img
        src="/images/hero-cinematic.webp"
        alt=""
        width={1774}
        height={887}
        fetchPriority="high"
        decoding="async"
        className="h-full w-full object-contain select-none"
      />
    </picture>
  );
}

export function HeroSection({ contact }: HeroSectionProps) {
  const t = useTranslations("hero");
  const tContact = useTranslations("contact");

  const whatsapp = buildWhatsappHref(contact, tContact("whatsappPrefill"));
  const emailSubject = tContact("emailSubject");

  return (
    <section
      id="home"
      className="relative overflow-hidden border-b border-[#22252A] bg-[#040506]"
    >
      {/* =================================================================
          DESKTOP HERO (lg+: 1024px – 4K)
          Layer 1: Full-bleed continuous studio atmosphere (edge-to-edge)
          Layer 2: Right-positioned 58%-width artwork (zero overlap with left text)
          ================================================================= */}
      <div className="relative hidden min-h-[600px] h-[clamp(600px,46vw,840px)] max-h-[calc(100svh-70px)] flex-col justify-between lg:flex">
        {/* Layer 1: Full-width continuous cinematic atmosphere extending from navbar to next section */}
        <div className="pointer-events-none absolute inset-0" aria-hidden="true">
          <div
            className="absolute inset-0"
            style={{
              background:
                "radial-gradient(ellipse 68% 72% at 68% 48%, rgba(110, 165, 34, 0.14) 0%, rgba(28, 44, 12, 0.12) 38%, rgba(4, 5, 6, 0) 76%)",
            }}
          />
          <div
            className="absolute inset-x-0 bottom-0 h-[28%]"
            style={{
              background:
                "radial-gradient(ellipse 55% 80% at 66% 100%, rgba(140, 200, 42, 0.10) 0%, rgba(4, 5, 6, 0) 72%)",
            }}
          />

          {/* Layer 2: Main cinematic artwork (~58% width, right-positioned, all 4 edges seamlessly feathered) */}
          <div className="relative mx-auto h-full w-full max-w-[1680px]">
            <div
              className="absolute top-1/2 right-[2%] aspect-[2/1] w-[58%] max-w-[1060px] -translate-y-[52%] xl:right-[3%] xl:w-[58%]"
              style={{
                WebkitMaskImage:
                  "linear-gradient(to right, transparent 0%, black 14%, black 88%, transparent 100%), linear-gradient(to bottom, transparent 0%, black 10%, black 84%, transparent 100%)",
                WebkitMaskComposite: "source-in",
                maskImage:
                  "linear-gradient(to right, transparent 0%, black 14%, black 88%, transparent 100%), linear-gradient(to bottom, transparent 0%, black 10%, black 84%, transparent 100%)",
                maskComposite: "intersect",
              }}
            >
              <HeroArtwork className="block h-full w-full" />
            </div>
          </div>

          {/* Gentle bottom-edge transition into #08090A Brand Statement section */}
          <div className="absolute inset-x-0 bottom-0 h-14 bg-gradient-to-t from-[#08090A] to-transparent" />
        </div>

        {/* Content Overlay: Left Dark Column (zero overlap) | Lower-Right Everything digital. */}
        <div className="relative z-10 mx-auto flex w-full max-w-[1560px] flex-1 flex-col justify-between px-[5%] py-10 xl:py-12">
          <div className="max-w-[460px] space-y-5 xl:max-w-[500px] xl:space-y-6">
            <h1 className="font-display text-[3.85rem] leading-[0.95] font-bold tracking-[-0.045em] text-[#F5F5F5] drop-shadow-[0_12px_32px_rgba(0,0,0,0.75)] xl:text-[5rem] 2xl:text-[5.5rem]">
              <span className="block">{t("headlineUpperLine1")}</span>
              <span className="block">{t("headlineUpperLine2")}</span>
            </h1>

            <p className="max-w-[390px] text-[15.5px] leading-[1.6] text-[#D4D6DE]">
              {t("description")}
            </p>

            {/* Dual Direct Contact Buttons */}
            <div className="flex flex-wrap items-center gap-3.5 pt-1">
              <a
                href={whatsapp.href}
                target={whatsapp.external ? "_blank" : undefined}
                rel={whatsapp.external ? "noopener noreferrer" : undefined}
                className="inline-flex h-12 items-center gap-2.5 rounded-[7px] bg-[#BEFF46] px-6 text-[14.5px] font-semibold text-[#08090A] shadow-[0_10px_28px_rgba(190,255,70,0.28)] transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#D0FF78] active:scale-[0.98]"
              >
                <MessageCircle className="h-4 w-4" aria-hidden="true" />
                <span>{t("whatsappCta")}</span>
                <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
              </a>

              <EmailActionLink
                contact={contact}
                subject={emailSubject}
                className="inline-flex h-12 items-center gap-2.5 rounded-[7px] border border-[#303438] bg-[#101214]/88 px-6 text-[14.5px] font-medium text-[#F5F5F5] backdrop-blur-md transition-all duration-200 hover:-translate-y-0.5 hover:border-[#BEFF46]/70 hover:bg-[#171A1C] active:scale-[0.98]"
              >
                <Mail className="h-4 w-4 text-[#D4D6DE]" aria-hidden="true" />
                <span>{t("emailCta")}</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </EmailActionLink>
            </div>
          </div>

          {/* Lower-Right Secondary Headline Counterweight */}
          <div className="flex items-end justify-end">
            <p
              className="text-right font-display text-[3.5rem] leading-[0.94] font-bold tracking-[-0.045em] drop-shadow-[0_14px_38px_rgba(0,0,0,0.95)] xl:text-[4.65rem] 2xl:text-[5.25rem]"
              aria-label={`${t("headlineLowerLine1")} ${t("headlineLowerLine2")}`}
            >
              <span className="block text-[#BEFF46]">{t("headlineLowerLine1")}</span>
              <span className="block text-[#F5F5F5]">{t("headlineLowerLine2")}</span>
            </p>
          </div>
        </div>
      </div>

      {/* =================================================================
          TABLET HERO (md to lg: 768px–1023px)
          ================================================================= */}
      <div className="relative hidden min-h-[540px] flex-col justify-between md:flex lg:hidden">
        <div className="pointer-events-none absolute inset-0" aria-hidden="true">
          <div
            className="absolute inset-0"
            style={{
              background:
                "radial-gradient(ellipse 75% 75% at 68% 55%, rgba(110, 165, 34, 0.13) 0%, rgba(4, 5, 6, 0) 75%)",
            }}
          />
          <div
            className="absolute right-[2%] bottom-[8%] aspect-[2/1] w-[62%]"
            style={{
              WebkitMaskImage:
                "linear-gradient(to right, transparent 0%, black 14%, black 90%, transparent 100%), linear-gradient(to bottom, transparent 0%, black 10%, black 85%, transparent 100%)",
              WebkitMaskComposite: "source-in",
              maskImage:
                "linear-gradient(to right, transparent 0%, black 14%, black 90%, transparent 100%), linear-gradient(to bottom, transparent 0%, black 10%, black 85%, transparent 100%)",
              maskComposite: "intersect",
            }}
          >
            <HeroArtwork className="block h-full w-full" />
          </div>
          <div className="absolute inset-x-0 bottom-0 h-12 bg-gradient-to-t from-[#08090A] to-transparent" />
        </div>

        <div className="relative z-10 mx-auto flex w-full max-w-[960px] flex-1 flex-col justify-between px-[5%] py-9">
          <div className="max-w-[380px] space-y-4">
            <h1 className="font-display text-[3.1rem] leading-[0.96] font-bold tracking-[-0.042em] text-[#F5F5F5]">
              <span className="block">{t("headlineUpperLine1")}</span>
              <span className="block">{t("headlineUpperLine2")}</span>
            </h1>
            <p className="text-[14.5px] leading-[1.6] text-[#D4D6DE]">{t("description")}</p>
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <a
                href={whatsapp.href}
                target={whatsapp.external ? "_blank" : undefined}
                rel={whatsapp.external ? "noopener noreferrer" : undefined}
                className="inline-flex h-11 items-center gap-2 rounded-[7px] bg-[#BEFF46] px-5 text-sm font-semibold text-[#08090A] shadow-[0_8px_24px_rgba(190,255,70,0.28)]"
              >
                <MessageCircle className="h-4 w-4" aria-hidden="true" />
                <span>{t("whatsappCta")}</span>
                <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
              </a>
              <EmailActionLink
                contact={contact}
                subject={emailSubject}
                className="inline-flex h-11 items-center gap-2 rounded-[7px] border border-[#303438] bg-[#101214]/90 px-5 text-sm font-medium text-[#F5F5F5]"
              >
                <Mail className="h-4 w-4 text-[#D4D6DE]" aria-hidden="true" />
                <span>{t("emailCta")}</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </EmailActionLink>
            </div>
          </div>

          <div className="flex items-end justify-end pt-6">
            <p
              className="text-right font-display text-[2.85rem] leading-[0.94] font-bold tracking-[-0.042em] drop-shadow-[0_12px_32px_rgba(0,0,0,0.95)]"
              aria-label={`${t("headlineLowerLine1")} ${t("headlineLowerLine2")}`}
            >
              <span className="block text-[#BEFF46]">{t("headlineLowerLine1")}</span>
              <span className="block text-[#F5F5F5]">{t("headlineLowerLine2")}</span>
            </p>
          </div>
        </div>
      </div>

      {/* =================================================================
          MOBILE HERO (< md: 320px–767px)
          ================================================================= */}
      <div className="flex flex-col bg-[#040506] md:hidden">
        <div className="relative aspect-[2/1] w-full overflow-hidden bg-[#040506]">
          <HeroArtwork className="block h-full w-full" />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 bottom-0 h-10 bg-gradient-to-t from-[#040506] to-transparent"
          />
        </div>

        <div className="space-y-4 bg-gradient-to-b from-[#040506] to-[#08090A] px-5 pt-2 pb-8">
          <h1 className="font-display text-[2.25rem] leading-[0.98] font-bold tracking-[-0.042em] text-[#F5F5F5] sm:text-5xl">
            <span className="block">
              {t("headlineUpperLine1")} {t("headlineUpperLine2")}
            </span>
            <span className="mt-1 block">
              <span className="text-[#BEFF46]">{t("headlineLowerLine1")}</span>{" "}
              <span>{t("headlineLowerLine2")}</span>
            </span>
          </h1>

          <p className="text-[14.5px] leading-[1.6] text-[#C4C6CE]">{t("description")}</p>

          <div className="grid grid-cols-2 gap-3 pt-1">
            <a
              href={whatsapp.href}
              target={whatsapp.external ? "_blank" : undefined}
              rel={whatsapp.external ? "noopener noreferrer" : undefined}
              className="inline-flex h-12 items-center justify-center gap-2 rounded-[7px] bg-[#BEFF46] px-4 text-sm font-semibold text-[#08090A] shadow-[0_8px_24px_rgba(190,255,70,0.22)]"
            >
              <MessageCircle className="h-4 w-4" aria-hidden="true" />
              <span>{t("whatsappCta")}</span>
              <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
            </a>

            <EmailActionLink
              contact={contact}
              subject={emailSubject}
              className="inline-flex h-12 items-center justify-center gap-2 rounded-[7px] border border-[#303438] bg-[#101214] px-4 text-sm font-medium text-[#F5F5F5]"
            >
              <Mail className="h-4 w-4" aria-hidden="true" />
              <span>{t("emailCta")}</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </EmailActionLink>
          </div>
        </div>
      </div>
    </section>
  );
}
