import type { MetadataRoute } from "next";
import { SUPPORTED_LOCALES, siteConfig } from "@/config/site";

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = siteConfig.siteUrl.replace(/\/$/, "");
  const routes = ["", "/request", "/privacy", "/legal", "/terms"];
  const now = new Date();

  const entries: MetadataRoute.Sitemap = [];

  for (const route of routes) {
    for (const locale of SUPPORTED_LOCALES) {
      const languages: Record<string, string> = {
        "x-default": `${baseUrl}/en${route}`,
      };
      for (const altLocale of SUPPORTED_LOCALES) {
        languages[altLocale] = `${baseUrl}/${altLocale}${route}`;
      }

      const priority = route === "" ? 1.0 : route === "/request" ? 0.9 : 0.4;
      const changeFrequency =
        route === "" || route === "/request" ? "weekly" : "monthly";

      entries.push({
        url: `${baseUrl}/${locale}${route}`,
        lastModified: now,
        changeFrequency,
        priority,
        alternates: {
          languages,
        },
      });
    }
  }

  return entries;
}
