import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { Logo } from "@/components/ui/Logo";

export function Footer() {
  const t = useTranslations("footer");
  const currentYear = new Date().getFullYear();

  return (
    <footer className="relative overflow-hidden bg-[#060709]">
      {/* Subtle atmospheric dark-obsidian & lime rim glow (CSS radial-gradient, zero GPU blur) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(ellipse 36% 140% at 22% 0%, rgba(190, 255, 70, 0.08) 0%, transparent 70%)",
        }}
      />

      <div className="relative z-10 mx-auto flex w-full max-w-[1640px] flex-col gap-5 px-5 py-8 sm:px-[4.5%] sm:py-9 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap items-center gap-x-7 gap-y-3">
          <Link href="/" className="inline-flex transition-opacity hover:opacity-90">
            <Logo size="md" className="text-[1.6rem]" />
          </Link>
        </div>

        <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
          <div className="flex items-center gap-3">
            <span className="h-px w-6 bg-[#BEFF46]/70" aria-hidden="true" />
            <span className="text-[13px] italic tracking-[0.02em] text-[#D4D6DE]">
              {t("tagline")}
            </span>
          </div>
          <span className="text-[13px] text-[#9A9AA3]">{t("copyright", { year: currentYear })}</span>
        </div>
      </div>
    </footer>
  );
}
