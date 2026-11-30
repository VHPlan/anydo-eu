import type { AppLocale, CapabilityId } from "./site";

export type ProjectStatus = "live" | "in_progress" | "completed" | "archived";

export interface LocalizedText {
  en: string;
  de: string;
  ro: string;
}

export interface ProjectItem {
  id: string;
  slug: string;
  name: string;
  coverImage: string;
  category: CapabilityId;
  description: LocalizedText;
  techStack: string[];
  status: ProjectStatus;
  url?: string;
  caseStudy?: {
    challenge: LocalizedText;
    solution: LocalizedText;
    outcome: LocalizedText;
  };
  screenshots?: Array<{
    src: string;
    alt: LocalizedText;
  }>;
}

/**
 * Real portfolio projects managed centrally.
 * Intentionally empty until real, verified projects are added by the ANYDO owner.
 * Never add fabricated projects, clients, or outcomes.
 */
export const PROJECTS: ProjectItem[] = [];

export function getProjects(): ProjectItem[] {
  return PROJECTS;
}

export function getProjectCategories(projects: ProjectItem[]): CapabilityId[] {
  return Array.from(new Set(projects.map((project) => project.category)));
}

export function getLocalizedProjectText(text: LocalizedText, locale: AppLocale): string {
  return text[locale] || text.en;
}
