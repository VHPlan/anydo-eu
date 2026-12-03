import { describe, expect, it } from "vitest";
import { normalizeCanonicalSiteUrl } from "@/config/site";
import sitemap from "@/app/sitemap";
import robots from "@/app/robots";

describe("SEO canonicalization", () => {
  it("normalizes all four anydo.eu variants to https://anydo.eu", () => {
    expect(normalizeCanonicalSiteUrl("http://anydo.eu")).toBe("https://anydo.eu");
    expect(normalizeCanonicalSiteUrl("http://www.anydo.eu")).toBe("https://anydo.eu");
    expect(normalizeCanonicalSiteUrl("https://www.anydo.eu/")).toBe("https://anydo.eu");
    expect(normalizeCanonicalSiteUrl("https://anydo.eu/")).toBe("https://anydo.eu");
    expect(normalizeCanonicalSiteUrl(undefined)).toBe("https://anydo.eu");
  });

  it("emits only canonical HTTPS non-WWW URLs with reciprocal hreflang and x-default in sitemap", () => {
    const entries = sitemap();
    expect(entries.length).toBe(15);

    for (const entry of entries) {
      expect(entry.url.startsWith("https://anydo.eu/")).toBe(true);
      expect(entry.url).not.toContain("www.anydo.eu");
      expect(entry.url).not.toContain("http://");

      const langs = entry.alternates?.languages as Record<string, string> | undefined;
      expect(langs).toBeDefined();
      expect(langs?.en?.startsWith("https://anydo.eu/en")).toBe(true);
      expect(langs?.de?.startsWith("https://anydo.eu/de")).toBe(true);
      expect(langs?.ro?.startsWith("https://anydo.eu/ro")).toBe(true);
      expect(langs?.["x-default"]).toBe(langs?.en);
    }
  });

  it("points robots.txt sitemap to canonical HTTPS non-WWW URL", () => {
    const config = robots();
    expect(config.sitemap).toBe("https://anydo.eu/sitemap.xml");
  });
});
