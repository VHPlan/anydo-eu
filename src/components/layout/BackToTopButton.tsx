"use client";

import { useEffect, useState } from "react";
import { ArrowUp } from "lucide-react";
import { useTranslations } from "next-intl";
import { cn } from "@/lib/utils";

const SHOW_AFTER_PX = 400;

export function BackToTopButton() {
  const tA11y = useTranslations("a11y");
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      setVisible(window.scrollY >= SHOW_AFTER_PX);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const handleScrollTop = () => {
    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.scrollTo({ top: 0, behavior: prefersReduced ? "auto" : "smooth" });
  };

  const label = tA11y("backToTop");

  return (
    <button
      type="button"
      onClick={handleScrollTop}
      aria-label={label}
      title={label}
      aria-hidden={!visible}
      tabIndex={visible ? 0 : -1}
      data-testid="back-to-top-button"
      className={cn(
        "group fixed right-5 bottom-5 z-30 inline-flex h-[46px] w-[46px] items-center justify-center rounded-xl border border-[#BEFF46]/35 bg-[#0B0E12]/88 text-[#BEFF46] backdrop-blur-xl shadow-[0_14px_34px_-10px_rgba(0,0,0,0.9),inset_0_1px_0_rgba(255,255,255,0.08)] transition-all duration-300 motion-reduce:transition-none sm:right-7 sm:bottom-7 cursor-pointer",
        "hover:-translate-y-0.5 hover:border-[#BEFF46]/80 hover:bg-[#10141A]/95 hover:shadow-[0_0_26px_-4px_rgba(190,255,70,0.52)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#BEFF46]",
        visible
          ? "pointer-events-auto translate-y-0 scale-100 opacity-100"
          : "pointer-events-none translate-y-3 scale-90 opacity-0"
      )}
    >
      <ArrowUp
        className="h-[18px] w-[18px] transition-transform duration-200 group-hover:-translate-y-0.5 motion-reduce:transition-none"
        aria-hidden="true"
      />
    </button>
  );
}
