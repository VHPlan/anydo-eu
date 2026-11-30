import { useTranslations } from "next-intl";
import { Reveal } from "@/components/animations/Reveal";

export function BrandStatementSection() {
  const t = useTranslations("statement");

  return (
    <section
      id="statement"
      className="border-b border-[#22252A] bg-[#0B0D0F] py-10 sm:py-13 lg:py-15"
    >
      <div className="mx-auto w-full max-w-[1640px] px-5 sm:px-[4.5%]">
        <Reveal>
          <div className="grid grid-cols-1 items-center gap-6 lg:grid-cols-12 lg:gap-10">
            <blockquote className="font-display text-[1.85rem] leading-[1.1] font-bold tracking-[-0.036em] sm:text-4xl lg:col-span-6 xl:text-[2.75rem]">
              <span className="block text-[#F5F5F5]">{t("line1")}</span>
              <span className="mt-1 block text-[#BEFF46]">{t("line2")}</span>
            </blockquote>

            {/* Subtle vertical electric-lime separator matching reference */}
            <div className="lg:col-span-6 lg:border-l lg:border-[#BEFF46]/65 lg:pl-10">
              <p className="text-[15.5px] leading-[1.7] text-[#C4C6CE] sm:text-[17px]">{t("body")}</p>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
