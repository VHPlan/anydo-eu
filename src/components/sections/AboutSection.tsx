import { Globe, Layers, MessageSquare, ShieldCheck } from "lucide-react";
import { useTranslations } from "next-intl";
import { Reveal } from "@/components/animations/Reveal";

interface PrincipleItem {
  title: string;
  description: string;
}

const PRINCIPLE_ICONS = [MessageSquare, Layers, ShieldCheck, Globe] as const;

export function AboutSection() {
  const t = useTranslations("about");
  const principles = t.raw("principles") as PrincipleItem[];

  return (
    <section
      id="about"
      className="scroll-mt-20 border-b border-white/[0.08] bg-[#08090A] py-12 sm:py-16 lg:py-20"
    >
      <div className="mx-auto w-full max-w-[1640px] px-5 sm:px-[4.5%]">
        {/* Top 2-Column Editorial Split with Vertical Lime Divider */}
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-center lg:gap-10">
          <div className="lg:col-span-5">
            <Reveal>
              <div className="flex items-center gap-3">
                <span className="h-px w-6 bg-[#BEFF46]" aria-hidden="true" />
                <p className="font-mono text-xs font-medium tracking-[0.2em] text-[#BEFF46] uppercase">
                  {t("label")}
                </p>
              </div>
              <h2 className="mt-3 font-display text-3xl leading-[1.05] font-semibold tracking-[-0.038em] text-[#F5F5F5] sm:text-4xl lg:text-[3rem]">
                <span className="block">{t("headingLine1")}</span>
                <span className="mt-0.5 block text-[#E4E4E7]">{t("headingLine2")}</span>
              </h2>
            </Reveal>
          </div>

          <div className="lg:col-span-7 lg:border-l lg:border-[#BEFF46]/60 lg:pl-10">
            <Reveal delay={0.05}>
              <p className="max-w-[58ch] text-[15.5px] leading-[1.7] text-[#D4D6DE] sm:text-[17px]">
                {t("body")}
              </p>
            </Reveal>
          </div>
        </div>

        {/* Bottom 4-Column Horizontal Principles Strip */}
        <div className="mt-9 grid grid-cols-1 gap-6 border-t border-white/[0.08] pt-8 sm:grid-cols-2 lg:mt-11 lg:grid-cols-4 lg:gap-0 lg:divide-x lg:divide-white/[0.1]">
          {principles.map((principle, index) => {
            const Icon = PRINCIPLE_ICONS[index % PRINCIPLE_ICONS.length]!;
            return (
              <div
                key={principle.title}
                className="group flex items-start gap-3.5 transition-colors lg:px-7 lg:first:pl-0 lg:last:pr-0"
              >
                <Icon
                  className="mt-0.5 h-5 w-5 shrink-0 text-[#BEFF46] transition-transform duration-200 group-hover:scale-110"
                  aria-hidden="true"
                />
                <div>
                  <h3 className="font-display text-base leading-snug font-semibold tracking-[-0.015em] text-[#F5F5F5] transition-colors group-hover:text-[#BEFF46]">
                    {principle.title}
                  </h3>
                  <p className="mt-1.5 text-[13.5px] leading-[1.55] text-[#A1A1AA]">
                    {principle.description}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
