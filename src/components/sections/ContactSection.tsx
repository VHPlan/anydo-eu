"use client";

import { useState } from "react";
import Image from "next/image";
import { ArrowRight, ArrowUpRight, Mail, Plus } from "lucide-react";
import { useTranslations } from "next-intl";
import type { DirectContactConfig } from "@/config/site";
import { buildWhatsappHref } from "@/lib/contact-links";
import { Reveal } from "@/components/animations/Reveal";
import { EmailActionLink } from "@/components/ui/EmailActionLink";
import { ProjectInquiryForm } from "@/components/sections/ProjectInquiryForm";
import { cn } from "@/lib/utils";

interface ContactSectionProps {
  contact: DirectContactConfig;
}

interface FaqItem {
  question: string;
  answer: string;
}

function WhatsAppIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.9"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <path d="M3 21l1.65-3.8a9 9 0 1 1 3.4 2.9L3 21" />
      <path d="M9 10a.5.5 0 0 0 1 0V9a.5.5 0 0 0-1 0v1a5 5 0 0 0 5 5h1a.5.5 0 0 0 0-1h-1a.5.5 0 0 0 0 1" />
    </svg>
  );
}

export function ContactSection({ contact }: ContactSectionProps) {
  const t = useTranslations("contact");
  const tFaq = useTranslations("faq");
  const faqItems = tFaq.raw("items") as FaqItem[];
  const [openFaq, setOpenFaq] = useState<number | null>(null);

  const whatsapp = buildWhatsappHref(contact, t("whatsappPrefill"));
  const emailSubject = t("emailSubject");

  return (
    <>
      {/* Band 1: Direct Contact — Compact, Tight Vertical Rhythm, Full-Bleed Cinematic Lighting */}
      <section
        id="contact"
        className="relative scroll-mt-20 overflow-hidden border-b border-white/[0.08] bg-[#08090A] py-9 sm:py-11 lg:py-13"
      >
        {/* Atmospheric Green-Light Background filling the entire section height smoothly */}
        <Image
          src="/images/contact-atmosphere.jpg"
          alt=""
          fill
          sizes="100vw"
          className="pointer-events-none object-cover object-center opacity-90"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              "radial-gradient(ellipse 52% 95% at 54% 50%, rgba(190, 255, 70, 0.14) 0%, rgba(8, 9, 10, 0.25) 55%, rgba(8, 9, 10, 0.82) 100%)",
          }}
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-8 bg-gradient-to-b from-[#08090A] to-transparent"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-8 bg-gradient-to-t from-[#08090A] to-transparent"
        />

        <div className="relative z-10 mx-auto w-full max-w-[1640px] px-5 sm:px-[4.5%]">
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start lg:gap-10">
            {/* Left Heading */}
            <div className="lg:col-span-4">
              <Reveal>
                <div className="flex items-center gap-3">
                  <span className="h-px w-6 bg-[#BEFF46]" aria-hidden="true" />
                  <p className="font-mono text-xs font-medium tracking-[0.2em] text-[#BEFF46] uppercase">
                    {t("label")}
                  </p>
                </div>

                <h2 className="mt-2.5 font-display text-3xl leading-[1.03] font-semibold tracking-[-0.038em] text-[#F5F5F5] sm:text-4xl lg:text-[2.95rem]">
                  <span className="block">{t("headingLine1")}</span>
                  <span className="mt-0.5 block text-[#BEFF46]">{t("headingLine2")}</span>
                </h2>
              </Reveal>
            </div>

            {/* Right: Glowing Lime WhatsApp Card + Dark Glass Email Card + Project Brief Form */}
            <div className="lg:col-span-8">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <a
                  href={whatsapp.href}
                  target={whatsapp.external ? "_blank" : undefined}
                  rel={whatsapp.external ? "noopener noreferrer" : undefined}
                  className="group flex min-h-[104px] items-center gap-4 rounded-xl border border-[#D4FF82]/75 bg-gradient-to-br from-[#D2FF7A] via-[#BEFF46] to-[#9BE32B] px-6 py-5 text-[#08090A] shadow-[0_0_42px_-8px_rgba(190,255,70,0.55)] transition-all duration-200 hover:-translate-y-0.5 hover:brightness-105 sm:px-7"
                >
                  <WhatsAppIcon className="h-7 w-7 shrink-0 text-[#08090A]" />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <span className="font-display text-xl font-bold tracking-[-0.02em] sm:text-2xl">
                        {t("whatsappLabel")}
                      </span>
                      <ArrowUpRight
                        className="h-5 w-5 shrink-0 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                        aria-hidden="true"
                      />
                    </div>
                    <p className="mt-0.5 text-[13.5px] font-medium text-[#08090A]/80">
                      {t("whatsappSub")}
                    </p>
                  </div>
                </a>

                <EmailActionLink
                  contact={contact}
                  subject={emailSubject}
                  className="group flex min-h-[104px] items-center gap-4 rounded-xl border border-[#303438] bg-[#101214]/92 px-6 py-5 text-[#F5F5F5] backdrop-blur-md transition-all duration-200 hover:-translate-y-0.5 hover:border-[#BEFF46]/65 hover:bg-[#15181C] sm:px-7"
                >
                  <Mail
                    className="h-6 w-6 shrink-0 text-[#D4D6DE] transition-colors group-hover:text-[#BEFF46]"
                    aria-hidden="true"
                  />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <span className="font-display text-xl font-semibold tracking-[-0.02em] sm:text-2xl">
                        {t("emailLabel")}
                      </span>
                      <ArrowRight
                        className="h-5 w-5 shrink-0 text-[#D4D6DE] transition-all duration-200 group-hover:translate-x-0.5 group-hover:text-[#BEFF46]"
                        aria-hidden="true"
                      />
                    </div>
                    <p className="mt-0.5 text-[13.5px] text-[#A1A1AA]">
                      {t("emailSub")}
                    </p>
                  </div>
                </EmailActionLink>
              </div>

              <ProjectInquiryForm />
            </div>
          </div>
        </div>
      </section>

      {/* Band 2: Compact FAQ with Elegant Horizontal Separators */}
      <section
        id="faq"
        className="scroll-mt-20 border-b border-white/[0.08] bg-[#08090A] py-12 sm:py-16 lg:py-18"
      >
        <div className="mx-auto w-full max-w-[1640px] px-5 sm:px-[4.5%]">
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start lg:gap-12">
            {/* Left Title */}
            <div className="lg:col-span-4">
              <div className="flex items-center gap-3">
                <span className="h-px w-6 bg-[#BEFF46]" aria-hidden="true" />
                <p className="font-mono text-xs font-medium tracking-[0.2em] text-[#BEFF46] uppercase">
                  {tFaq("label")}
                </p>
              </div>
              <h2 className="mt-3 font-display text-3xl leading-[1.06] font-semibold tracking-[-0.038em] text-[#F5F5F5] sm:text-4xl">
                <span className="block">{tFaq("headingLine1")}</span>
                <span className="mt-0.5 block">{tFaq("headingLine2")}</span>
              </h2>
            </div>

            {/* Right: 6 Minimalist Horizontal-Separator Accordion Rows */}
            <div className="divide-y divide-white/[0.1] border-t border-b border-white/[0.1] lg:col-span-8">
              {faqItems.map((item, index) => {
                const isOpen = openFaq === index;
                const panelId = `faq-panel-${index}`;
                const buttonId = `faq-button-${index}`;
                return (
                  <div key={item.question}>
                    <h3>
                      <button
                        id={buttonId}
                        type="button"
                        aria-expanded={isOpen}
                        aria-controls={panelId}
                        onClick={() => setOpenFaq(isOpen ? null : index)}
                        className="group flex w-full items-center justify-between gap-6 py-4.5 text-left transition-colors cursor-pointer"
                      >
                        <span
                          className={cn(
                            "font-display text-base font-medium transition-colors sm:text-[17px]",
                            isOpen
                              ? "text-[#BEFF46]"
                              : "text-[#E4E4E7] group-hover:text-[#FFFFFF]"
                          )}
                        >
                          {item.question}
                        </span>
                        <Plus
                          className={cn(
                            "h-4 w-4 shrink-0 text-[#9A9AA3] transition-all duration-200 group-hover:text-[#BEFF46]",
                            isOpen && "rotate-45 text-[#BEFF46]"
                          )}
                          aria-hidden="true"
                        />
                      </button>
                    </h3>

                    <div
                      id={panelId}
                      role="region"
                      aria-labelledby={buttonId}
                      hidden={!isOpen}
                      className="overflow-hidden"
                    >
                      <p className="max-w-3xl pb-5 text-[14.5px] leading-[1.7] text-[#A1A1AA]">
                        {item.answer}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
