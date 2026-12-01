"use client";

import { useState, type ComponentType } from "react";
import Image from "next/image";
import {
  ArrowRight,
  ArrowUpRight,
  BrainCircuit,
  Code2,
  Database,
  Gamepad2,
  Layers,
  Megaphone,
  Palette,
  PlayCircle,
  Search,
  Server,
  Sparkles,
} from "lucide-react";
import { useTranslations } from "next-intl";
import { CAPABILITY_IDS, type CapabilityId } from "@/config/site";
import { Reveal } from "@/components/animations/Reveal";
import { cn } from "@/lib/utils";

type ServiceId = CapabilityId | "customRequest";

const SERVICE_ICONS: Record<ServiceId, ComponentType<{ className?: string }>> = {
  webDevelopment: Code2,
  softwareProgramming: Layers,
  artificialIntelligence: BrainCircuit,
  designCreative: Palette,
  gamingCommunities: Gamepad2,
  digitalBusiness: Database,
  infrastructureIt: Server,
  marketingOnline: Megaphone,
  researchProblemSolving: Search,
  streamingMultimedia: PlayCircle,
  customRequest: Sparkles,
};

const SERVICE_IMAGES: Record<ServiceId, { src: string; position: string }> = {
  webDevelopment: {
    src: "/images/services/01-web-development.webp",
    position: "object-right",
  },
  softwareProgramming: {
    src: "/images/services/02-software-programming.webp",
    position: "object-right",
  },
  artificialIntelligence: {
    src: "/images/services/03-artificial-intelligence.webp",
    position: "object-right",
  },
  designCreative: {
    src: "/images/services/04-design-creative.webp",
    position: "object-right",
  },
  gamingCommunities: {
    src: "/images/services/05-gaming-communities.webp",
    position: "object-right",
  },
  digitalBusiness: {
    src: "/images/services/06-digital-business.webp",
    position: "object-right",
  },
  infrastructureIt: {
    src: "/images/services/07-infrastructure-it.webp",
    position: "object-right",
  },
  marketingOnline: {
    src: "/images/services/08-marketing-online-presence.webp",
    position: "object-right",
  },
  researchProblemSolving: {
    src: "/images/services/09-research-problem-solving.webp",
    position: "object-[72%_center]",
  },
  streamingMultimedia: {
    src: "/images/services/10-streaming-multimedia.webp",
    position: "object-[72%_center]",
  },
  customRequest: {
    src: "/images/services/11-custom-digital-requests.webp",
    position: "object-right",
  },
};

interface ServiceEntry {
  id: ServiceId;
  title: string;
  description: string;
  featuredDescription: string;
  items: string[];
  image: string;
  imagePosition: string;
  isCustom?: boolean;
}

export function CapabilitiesSection() {
  const t = useTranslations("capabilities");
  const [activeId, setActiveId] = useState<ServiceId>("webDevelopment");

  const coreEntries: ServiceEntry[] = CAPABILITY_IDS.map((id) => ({
    id,
    title: t(`categories.${id}.title`),
    description: t(`categories.${id}.description`),
    featuredDescription: t(`categories.${id}.featuredDescription`),
    items: t.raw(`categories.${id}.items`) as string[],
    image: SERVICE_IMAGES[id].src,
    imagePosition: SERVICE_IMAGES[id].position,
  }));

  const customEntry: ServiceEntry = {
    id: "customRequest",
    title: t("customRequest.title"),
    description: t("customRequest.description"),
    featuredDescription: t("customRequest.featuredDescription"),
    items: t.raw("customRequest.items") as string[],
    image: SERVICE_IMAGES.customRequest.src,
    imagePosition: SERVICE_IMAGES.customRequest.position,
    isCustom: true,
  };

  const allEntries = [...coreEntries, customEntry];
  const activeEntry = allEntries.find((entry) => entry.id === activeId) ?? coreEntries[0]!;
  const CustomIcon = SERVICE_ICONS.customRequest;
  const isCustomActive = activeId === "customRequest";

  return (
    <section
      id="capabilities"
      className="scroll-mt-20 border-b border-white/[0.08] bg-[#08090A] py-12 sm:py-16 lg:py-20"
    >
      <div className="mx-auto w-full max-w-[1640px] px-5 sm:px-[4.5%]">
        {/* Section Header */}
        <Reveal>
          <div className="flex items-center gap-3">
            <span className="h-px w-6 bg-[#BEFF46]" aria-hidden="true" />
            <p className="font-mono text-xs font-medium tracking-[0.2em] text-[#BEFF46] uppercase">
              {t("label")}
            </p>
          </div>
          <h2 className="mt-3 font-display text-3xl leading-[1.05] font-semibold tracking-[-0.038em] text-[#F5F5F5] sm:text-4xl lg:text-[3.15rem]">
            {t("heading")}
          </h2>
        </Reveal>

        {/* Reference Two-Region Layout: Left 2-Column Service Index + Right Featured Service Visual */}
        <div className="mt-8 grid grid-cols-1 gap-8 lg:mt-10 lg:grid-cols-12 lg:items-start lg:gap-10">
          {/* Left: 2-Column Compact Service Index (10 Core + Full-Width Custom Request) */}
          <div className="lg:col-span-7">
            <div className="grid grid-cols-1 gap-x-8 sm:grid-cols-2">
              {coreEntries.map((entry) => {
                const Icon = SERVICE_ICONS[entry.id];
                const isActive = entry.id === activeId;
                return (
                  <button
                    key={entry.id}
                    type="button"
                    data-service-id={entry.id}
                    onClick={() => setActiveId(entry.id)}
                    onPointerEnter={(e) => {
                      if (e.pointerType === "mouse") setActiveId(entry.id);
                    }}
                    aria-pressed={isActive}
                    className={cn(
                      "group flex w-full items-start gap-3.5 border-b py-4 text-left transition-colors duration-200 cursor-pointer",
                      isActive
                        ? "border-[#BEFF46]/55 bg-[#BEFF46]/[0.035] px-2.5 -mx-2.5 rounded-t-[4px]"
                        : "border-white/[0.08] hover:border-white/[0.18]"
                    )}
                  >
                    <Icon
                      className={cn(
                        "mt-0.5 h-5 w-5 shrink-0 transition-colors",
                        isActive ? "text-[#BEFF46]" : "text-[#BEFF46]/85 group-hover:text-[#BEFF46]"
                      )}
                      aria-hidden="true"
                    />
                    <span className="min-w-0 flex-1">
                      <span
                        className={cn(
                          "block font-display text-[15px] leading-snug font-semibold tracking-[-0.015em] transition-colors",
                          isActive ? "text-[#FFFFFF]" : "text-[#F5F5F5] group-hover:text-[#FFFFFF]"
                        )}
                      >
                        {entry.title}
                      </span>
                      <span className="mt-1 block text-[12.5px] leading-[1.45] text-[#A1A1AA]">
                        {entry.description}
                      </span>
                    </span>
                    <ArrowRight
                      className={cn(
                        "mt-1 h-4 w-4 shrink-0 transition-all duration-200",
                        isActive
                          ? "translate-x-0.5 text-[#BEFF46]"
                          : "text-[#8E939B] group-hover:translate-x-0.5 group-hover:text-[#BEFF46]"
                      )}
                      aria-hidden="true"
                    />
                  </button>
                );
              })}
            </div>

            {/* 11th Category: Custom Digital Requests (Full-Width Strip) */}
            <button
              type="button"
              data-service-id="customRequest"
              onClick={() => setActiveId("customRequest")}
              onPointerEnter={(e) => {
                if (e.pointerType === "mouse") setActiveId("customRequest");
              }}
              aria-pressed={isCustomActive}
              className={cn(
                "group mt-4 flex w-full items-start gap-3.5 rounded-lg border px-4 py-3.5 text-left transition-all duration-200 cursor-pointer",
                isCustomActive
                  ? "border-[#BEFF46]/65 bg-[#BEFF46]/[0.06]"
                  : "border-[#BEFF46]/25 bg-[#101214]/80 hover:border-[#BEFF46]/45 hover:bg-[#14171B]"
              )}
            >
              <CustomIcon
                className="mt-0.5 h-5 w-5 shrink-0 text-[#BEFF46]"
                aria-hidden="true"
              />
              <span className="min-w-0 flex-1">
                <span className="block font-display text-[15px] font-semibold tracking-[-0.015em] text-[#F5F5F5]">
                  {customEntry.title}
                </span>
                <span className="mt-0.5 block text-[12.5px] leading-[1.45] text-[#A1A1AA]">
                  {customEntry.description}
                </span>
              </span>
              <ArrowRight
                className={cn(
                  "mt-1 h-4 w-4 shrink-0 transition-transform duration-200",
                  isCustomActive
                    ? "translate-x-0.5 text-[#BEFF46]"
                    : "text-[#BEFF46]/80 group-hover:translate-x-0.5"
                )}
                aria-hidden="true"
              />
            </button>

            <p className="mt-4 text-xs text-[#9A9AA3]">{t("legalNote")}</p>
          </div>

          {/* Right: Featured Service Visual Showcase Card */}
          <div className="lg:col-span-5">
            <div
              data-testid="featured-service-card"
              className="relative overflow-hidden rounded-xl border border-[#BEFF46]/35 bg-[#08090A] shadow-[0_0_44px_-16px_rgba(190,255,70,0.28)] lg:sticky lg:top-24"
            >
              {/* Subtle top rim highlight */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-10 top-0 z-20 h-px bg-gradient-to-r from-transparent via-[#BEFF46]/80 to-transparent"
              />

              {/* Full-bleed category image background with smooth CSS transition */}
              <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
                <div key={activeEntry.id} className="absolute inset-0 transition-opacity duration-300 ease-out motion-reduce:transition-none">
                  <Image
                    src={activeEntry.image}
                    alt={activeEntry.title}
                    fill
                    sizes="(max-width: 1024px) 100vw, 42vw"
                    quality={75}
                    className={cn(
                      "scale-[1.03] object-cover select-none",
                      activeEntry.imagePosition
                    )}
                  />
                </div>

                {/* Seamless left-to-right readability scrim: crisp text left, vibrant artwork right */}
                <div className="absolute inset-0 bg-gradient-to-r from-[#08090A]/94 via-[#08090A]/58 to-transparent" />
                <div className="absolute inset-0 bg-gradient-to-t from-[#08090A]/60 via-transparent to-[#08090A]/20" />
                <div className="absolute inset-x-0 bottom-0 h-8 bg-gradient-to-t from-[#08090A] to-transparent" />
              </div>

              {/* Card Foreground HTML Content */}
              <div className="relative z-10 flex min-h-[360px] flex-col justify-between p-6 sm:min-h-[420px] sm:p-8">
                <div>
                  <div className="flex items-center gap-2.5">
                    <span className="h-px w-5 bg-[#BEFF46]" aria-hidden="true" />
                    <span className="font-mono text-[11px] font-medium tracking-[0.18em] text-[#D4D6DE] uppercase">
                      {t("featuredLabel")}
                    </span>
                  </div>

                  <h3
                    data-testid="featured-service-title"
                    className="mt-4 max-w-[14ch] font-display text-2xl leading-[1.08] font-semibold tracking-[-0.03em] text-[#FFFFFF] drop-shadow-[0_4px_18px_rgba(0,0,0,0.85)] sm:text-[2rem]"
                  >
                    {activeEntry.title}
                  </h3>

                  <p className="mt-3 max-w-[28ch] text-[13.5px] leading-[1.55] text-[#E4E4E7] drop-shadow-[0_2px_12px_rgba(0,0,0,0.9)]">
                    {activeEntry.featuredDescription}
                  </p>

                  <ul className="mt-5 space-y-1.5 text-xs text-[#F5F5F5] drop-shadow-[0_2px_10px_rgba(0,0,0,0.9)]">
                    {activeEntry.items.map((item) => (
                      <li key={item} className="flex items-center gap-2">
                        <span className="h-1 w-1 shrink-0 rounded-full bg-[#BEFF46]" aria-hidden="true" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="mt-7">
                  <a
                    href="#contact"
                    className="inline-flex items-center gap-2 rounded-[6px] bg-[#BEFF46] px-4 py-2.5 text-[13px] font-semibold text-[#08090A] shadow-[0_0_24px_-6px_rgba(190,255,70,0.65)] transition-all duration-200 hover:bg-[#D0FF78]"
                  >
                    <span>{t("exploreCta", { service: activeEntry.title })}</span>
                    <ArrowUpRight className="h-4 w-4 shrink-0" aria-hidden="true" />
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
