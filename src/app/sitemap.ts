import type { MetadataRoute } from "next";
import { SUPPORTED_LOCALES, siteConfig } from "@/config/site";

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = siteConfig.siteUrl.replace(/\/$/, "");
  const routes = ["", "/privacy", "/legal", "/terms"];
  const now = new Date();

  const entries: MetadataRoute.Sitemap = [];

  for (const route of routes) {
    for (const locale of SUPPORTED_LOCALES) {
      const languages: Record<string, string> = {};
      for (const altLocale of SUPPORTED_LOCALES) {
        languages[altLocale] = `${baseUrl}/${altLocale}${route}`;
      }

      entries.push({
        url: `${baseUrl}/${locale}${route}`,
        lastModified: now,
        changeFrequency: route === "" ? "weekly" : "monthly",
        priority: route === "" ? 1.0 : 0.4,
        alternates: {
          languages,
        },
      });
    }
  }

  return entries;
}
