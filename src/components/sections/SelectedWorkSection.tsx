"use client";

import { useState } from "react";
import Image from "next/image";
import { ArrowUpRight, X } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import {
  getLocalizedProjectText,
  getProjectCategories,
  getProjects,
  type ProjectItem,
} from "@/config/projects";
import type { AppLocale, CapabilityId } from "@/config/site";
import { cn } from "@/lib/utils";

export function SelectedWorkSection() {
  const t = useTranslations("work");
  const tCaps = useTranslations("capabilities.categories");
  const locale = useLocale() as AppLocale;

  const projects = getProjects();
  const categories = getProjectCategories(projects);
  const [selectedCategory, setSelectedCategory] = useState<CapabilityId | "all">("all");
  const [activeCaseStudy, setActiveCaseStudy] = useState<ProjectItem | null>(null);

  if (projects.length === 0) {
    return null;
  }

  const filteredProjects =
    selectedCategory === "all"
      ? projects
      : projects.filter((project) => project.category === selectedCategory);

  return (
    <section
      id="work"
      className="border-b border-white/[0.08] bg-[#08090C] py-16 sm:py-24 lg:py-28"
    >
      <div className="mx-auto w-full max-w-[1560px] px-5 sm:px-[5%]">
        <div className="flex items-center gap-3">
          <span className="h-px w-6 bg-[#BEFF46]" aria-hidden="true" />
          <p className="font-mono text-xs font-medium tracking-[0.2em] text-[#BEFF46] uppercase">
            {t("label")}
          </p>
        </div>
        <h2 className="mt-4 font-display text-3xl font-semibold tracking-[-0.04em] text-[#F5F5F5] sm:text-5xl">
          {t("heading")}
        </h2>
        <p className="mt-3 max-w-xl text-sm text-[#A1A1AA] sm:text-base">{t("subheading")}</p>

        {categories.length > 1 ? (
          <div className="mt-10 flex flex-wrap gap-2" role="tablist">
            <button
              type="button"
              role="tab"
              aria-selected={selectedCategory === "all"}
              onClick={() => setSelectedCategory("all")}
              className={cn(
                "rounded-[2px] border px-4 py-1.5 text-xs font-medium transition-colors cursor-pointer",
                selectedCategory === "all"
                  ? "border-[#BEFF46] bg-[#BEFF46] text-[#050608]"
                  : "border-white/15 bg-[#0D0F14] text-[#A1A1AA] hover:text-[#F5F5F5]"
              )}
            >
              {t("filterAll")}
            </button>
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                role="tab"
                aria-selected={selectedCategory === cat}
                onClick={() => setSelectedCategory(cat)}
                className={cn(
                  "rounded-[2px] border px-4 py-1.5 text-xs font-medium transition-colors cursor-pointer",
                  selectedCategory === cat
                    ? "border-[#BEFF46] bg-[#BEFF46] text-[#050608]"
                    : "border-white/15 bg-[#0D0F14] text-[#A1A1AA] hover:text-[#F5F5F5]"
                )}
              >
                {tCaps(`${cat}.title`)}
              </button>
            ))}
          </div>
        ) : null}

        <div className="mt-12 grid grid-cols-1 gap-8 md:grid-cols-2">
          {filteredProjects.map((project) => (
            <article
              key={project.id}
              className="group overflow-hidden border border-white/[0.1] bg-[#0B0D11]"
            >
              <div className="relative aspect-[16/10] w-full overflow-hidden border-b border-white/[0.08] bg-[#12151B]">
                <Image
                  src={project.coverImage}
                  alt={project.name}
                  fill
                  sizes="(max-width: 768px) 100vw, 50vw"
                  className="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                />
              </div>
              <div className="space-y-4 p-7">
                <div className="flex items-center justify-between gap-3">
                  <span className="font-mono text-xs text-[#BEFF46]">
                    {tCaps(`${project.category}.title`)}
                  </span>
                  <span className="font-mono text-[11px] text-[#9A9AA3] uppercase">
                    {t(`status.${project.status}`)}
                  </span>
                </div>
                <h3 className="font-display text-2xl font-semibold text-[#F5F5F5]">
                  {project.name}
                </h3>
                <p className="text-sm leading-relaxed text-[#A1A1AA]">
                  {getLocalizedProjectText(project.description, locale)}
                </p>
                <div className="flex flex-wrap items-center gap-5 pt-2">
                  {project.url ? (
                    <a
                      href={project.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 text-sm font-medium text-[#BEFF46] hover:text-[#D0FF78]"
                    >
                      <span>{t("viewProject")}</span>
                      <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                    </a>
                  ) : null}
                  {project.caseStudy ? (
                    <button
                      type="button"
                      onClick={() => setActiveCaseStudy(project)}
                      className="text-sm font-medium text-[#F5F5F5] underline decoration-white/25 underline-offset-4 hover:decoration-[#BEFF46] cursor-pointer"
                    >
                      {t("caseStudyLabel")}
                    </button>
                  ) : null}
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>

      {activeCaseStudy && activeCaseStudy.caseStudy ? (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-labelledby="case-study-title"
          onClick={() => setActiveCaseStudy(null)}
        >
          <div
            className="max-h-[85vh] w-full max-w-2xl overflow-y-auto border border-white/15 bg-[#0C0E12] p-7 sm:p-9"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4">
              <h3 id="case-study-title" className="font-display text-2xl font-semibold text-[#F5F5F5]">
                {activeCaseStudy.name}
              </h3>
              <button
                type="button"
                onClick={() => setActiveCaseStudy(null)}
                aria-label="Close"
                className="p-1.5 text-[#A1A1AA] hover:text-[#F5F5F5] cursor-pointer"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>
            <div className="mt-6 space-y-5 text-sm leading-relaxed text-[#A1A1AA]">
              <div>
                <h4 className="font-mono text-xs tracking-wider text-[#BEFF46] uppercase">
                  {t("challengeLabel")}
                </h4>
                <p className="mt-1.5">
                  {getLocalizedProjectText(activeCaseStudy.caseStudy.challenge, locale)}
                </p>
              </div>
              <div>
                <h4 className="font-mono text-xs tracking-wider text-[#BEFF46] uppercase">
                  {t("solutionLabel")}
                </h4>
                <p className="mt-1.5">
                  {getLocalizedProjectText(activeCaseStudy.caseStudy.solution, locale)}
                </p>
              </div>
              <div>
                <h4 className="font-mono text-xs tracking-wider text-[#BEFF46] uppercase">
                  {t("outcomeLabel")}
                </h4>
                <p className="mt-1.5">
                  {getLocalizedProjectText(activeCaseStudy.caseStudy.outcome, locale)}
                </p>
              </div>
            </div>
          </div>
        </div>
      ) : null}
    </section>
  );
}
