import fs from "node:fs";
import path from "node:path";
import { test, expect, type Page } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

const FINAL_PREVIEW_DIR = path.join(process.cwd(), "DESIGN_PREVIEW", "FINAL");

const VIEWPORTS = [
  { name: "ultrawide-2560", width: 2560, height: 1440 },
  { name: "desktop-1920", width: 1920, height: 1080 },
  { name: "desktop-1440", width: 1440, height: 900 },
  { name: "tablet-1024", width: 1024, height: 768 },
  { name: "tablet-768", width: 768, height: 1024 },
  { name: "mobile-430", width: 430, height: 932 },
  { name: "mobile-390", width: 390, height: 844 },
  { name: "mobile-375", width: 375, height: 812 },
  { name: "mobile-320", width: 320, height: 700 },
] as const;

async function revealEntirePage(page: Page) {
  await page.evaluate(async () => {
    const step = 550;
    for (let y = 0; y <= document.body.scrollHeight; y += step) {
      window.scrollTo({ top: y, behavior: "instant" });
      await new Promise((r) => setTimeout(r, 80));
    }
    window.scrollTo({ top: document.body.scrollHeight, behavior: "instant" });
    await new Promise((r) => setTimeout(r, 420));
    window.scrollTo({ top: 0, behavior: "instant" });
    await new Promise((r) => setTimeout(r, 600));
  });
}

test.beforeAll(() => {
  fs.mkdirSync(FINAL_PREVIEW_DIR, { recursive: true });
});

test("root route '/' defaults to /en even with German Accept-Language", async ({ browser }) => {
  const context = await browser.newContext({
    extraHTTPHeaders: { "Accept-Language": "de-DE,de;q=0.9,ro;q=0.8" },
  });
  const page = await context.newPage();
  await page.goto("/");
  await expect(page).toHaveURL(/\/en$/);
  await expect(page.locator("html")).toHaveAttribute("lang", "en");
  await expect(page.locator("#home")).toContainText("Anything");
  await context.close();
});

test("language switching persists across reload and root revisit", async ({ page }) => {
  await page.goto("/en");
  await expect(page.locator("#home")).toContainText("Anything");

  // Switch to German via premium flag dropdown
  await page.locator("header").getByTestId("language-switcher-trigger").first().click();
  await page.locator("header").getByRole("option", { name: /Deutsch/ }).first().click();
  await expect(page).toHaveURL(/\/de$/);
  await expect(page.locator("html")).toHaveAttribute("lang", "de");
  await expect(page.locator("#home")).toContainText("Was auch immer");

  // Reload stays in German
  await page.reload();
  await expect(page).toHaveURL(/\/de$/);

  // Revisiting "/" redirects to saved German preference
  await page.goto("/");
  await expect(page).toHaveURL(/\/de$/);

  // Switch to Romanian via premium flag dropdown
  await page.locator("header").getByTestId("language-switcher-trigger").first().click();
  await page.locator("header").getByRole("option", { name: /Română/ }).first().click();
  await expect(page).toHaveURL(/\/ro$/);
  await expect(page.locator("html")).toHaveAttribute("lang", "ro");
  await expect(page.locator("#home")).toContainText("Orice ai");
  await expect(page.locator("header")).toContainText("Servicii");
});

test("presentation rules: no forms, WhatsApp & Email only, hidden empty portfolio, 6 FAQ items", async ({
  page,
}) => {
  for (const locale of ["en", "de", "ro"] as const) {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto(`/${locale}`, { waitUntil: "networkidle" });

    // No forms anywhere on the page
    await expect(page.locator("form")).toHaveCount(0);

    // Hidden empty portfolio & nav links
    await expect(page.locator("#work")).toHaveCount(0);
    await expect(page.locator("header a[href$='#work']")).toHaveCount(0);

    // Direct WhatsApp & Email visible in Contact
    await expect(page.locator("#contact")).toContainText("WhatsApp");
    await expect(page.locator("#contact")).toContainText(/Email|E-Mail/);

    // 11 interactive service entries (10 core + Custom Digital Requests)
    await expect(page.locator("#capabilities button")).toHaveCount(11);

    // 6 FAQ items
    await expect(page.locator("#faq button")).toHaveCount(6);
  }
});

test("responsive layout has zero horizontal overflow across all 9 viewports and 3 locales", async ({
  page,
}, testInfo) => {
  test.setTimeout(120_000);
  const captureScreenshots = testInfo.project.name === "chromium";

  for (const locale of ["en", "de", "ro"] as const) {
    for (const vp of VIEWPORTS) {
      await page.setViewportSize({ width: vp.width, height: vp.height });
      await page.goto(`/${locale}`, { waitUntil: "networkidle" });

      const overflow = await page.evaluate(() => {
        return document.documentElement.scrollWidth - document.documentElement.clientWidth;
      });
      expect(overflow, `Overflow on /${locale} at ${vp.name}`).toBeLessThanOrEqual(1);

      if (captureScreenshots && vp.name === "ultrawide-2560" && locale === "en") {
        await page.screenshot({
          path: path.join(FINAL_PREVIEW_DIR, `en-desktop-2560.png`),
          fullPage: false,
        });
      }

      if (captureScreenshots && vp.name === "tablet-768" && locale === "en") {
        await page.screenshot({
          path: path.join(FINAL_PREVIEW_DIR, `en-tablet-768.png`),
          fullPage: false,
        });
      }

      if (captureScreenshots && vp.name === "desktop-1920") {
        await page.screenshot({
          path: path.join(FINAL_PREVIEW_DIR, `${locale}-desktop-1920.png`),
          fullPage: false,
        });
      }

      if (captureScreenshots && vp.name === "desktop-1440") {
        await page.screenshot({
          path: path.join(FINAL_PREVIEW_DIR, `${locale}-desktop-1440.png`),
          fullPage: false,
        });
        await revealEntirePage(page);
        await page.screenshot({
          path: path.join(FINAL_PREVIEW_DIR, `${locale}-desktop-fullpage.png`),
          fullPage: true,
        });
      }

      if (captureScreenshots && vp.name === "mobile-390") {
        await page.screenshot({
          path: path.join(FINAL_PREVIEW_DIR, `${locale}-mobile-390.png`),
          fullPage: false,
        });
        await revealEntirePage(page);
        await page.screenshot({
          path: path.join(FINAL_PREVIEW_DIR, `${locale}-mobile-fullpage.png`),
          fullPage: true,
        });
      }
    }
  }
});

test("interactive UI: mobile menu, services index showcase, FAQ accordion, cookie modal", async ({
  page,
}) => {
  // Mobile menu at 390x844
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/en", { waitUntil: "networkidle" });
  await page.getByRole("button", { name: "Open navigation menu" }).click();
  await expect(page.locator("#mobile-nav-drawer")).toBeVisible();
  if (test.info().project.name === "chromium") {
    await page.screenshot({
      path: path.join(FINAL_PREVIEW_DIR, "navbar-mobile-open.png"),
      fullPage: false,
    });
  }
  await page.getByRole("button", { name: "Close navigation menu" }).click();
  await expect(page.locator("#mobile-nav-drawer")).toBeHidden();

  // Desktop interactive tests
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/en", { waitUntil: "networkidle" });

  // Open flag dropdown and capture desktop screenshot
  await page.locator("header").getByTestId("language-switcher-trigger").first().click();
  await expect(page.locator("header").getByRole("option", { name: /Deutsch/ }).first()).toBeVisible();
  await page.waitForTimeout(260);
  if (test.info().project.name === "chromium") {
    await page.screenshot({
      path: path.join(FINAL_PREVIEW_DIR, "navbar-desktop-dropdown.png"),
      fullPage: false,
    });
  }
  await page.keyboard.press("Escape");

  // Interactive Services Index updates Featured Service panel
  const featuredTitle = page.getByTestId("featured-service-title");
  await expect(featuredTitle).toHaveText("Web Development");

  await page.locator("#capabilities button", { hasText: "Artificial Intelligence" }).click();
  await expect(featuredTitle).toHaveText("Artificial Intelligence");

  await page.locator("#capabilities button", { hasText: "Custom Digital Requests" }).click();
  await expect(featuredTitle).toHaveText("Custom Digital Requests");

  // Compact FAQ accordion toggle
  const firstFaq = page.locator("#faq button").first();
  await firstFaq.click();
  await expect(firstFaq).toHaveAttribute("aria-expanded", "true");

  // Cookie Settings modal
  await page.locator("footer").getByRole("button", { name: "Cookie Settings" }).click();
  await expect(page.getByRole("dialog")).toBeVisible();
  await page.getByRole("button", { name: "Save preferences" }).click();
  await expect(page.getByRole("dialog")).toBeHidden();
});

test("legal pages, sitemap, and robots work across EN, DE, RO", async ({ page, request }) => {
  for (const locale of ["en", "de", "ro"]) {
    for (const sub of ["", "/privacy", "/legal", "/terms"]) {
      const res = await page.goto(`/${locale}${sub}`);
      expect(res?.status()).toBe(200);
    }
  }

  const sitemapRes = await request.get("/sitemap.xml");
  expect(sitemapRes.status()).toBe(200);
  const robotsRes = await request.get("/robots.txt");
  expect(robotsRes.status()).toBe(200);
});

test("axe-core accessibility audit has zero critical or serious violations across EN, DE, RO", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 900 });

  for (const locale of ["en", "de", "ro"]) {
    await page.goto(`/${locale}`, { waitUntil: "networkidle" });
    await revealEntirePage(page);
    const results = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
      .analyze();

    const serious = results.violations.filter(
      (v) => v.impact === "critical" || v.impact === "serious"
    );
    expect(serious, `A11y violations on /${locale}: ${JSON.stringify(serious, null, 2)}`).toEqual(
      []
    );
  }
});

test("scroll-to-top: clickable logo and floating Back to Top button work across EN, DE, RO on desktop and mobile", async ({
  page,
}, testInfo) => {
  const EXPECTED_LABELS = {
    en: "Back to top",
    de: "Nach oben",
    ro: "Înapoi sus",
  } as const;

  const viewports = [
    { name: "desktop", width: 1440, height: 900 },
    { name: "mobile", width: 390, height: 844 },
  ] as const;

  for (const vp of viewports) {
    await page.setViewportSize({ width: vp.width, height: vp.height });

    for (const locale of ["en", "de", "ro"] as const) {
      await page.goto(`/${locale}`, { waitUntil: "networkidle" });

      // Mark window instance to prove logo click does not reload the page
      await page.evaluate(() => {
        (window as unknown as { __anydoNoReload?: boolean }).__anydoNoReload = true;
      });

      const backToTop = page.getByTestId("back-to-top-button");
      await expect(backToTop).toHaveAttribute("aria-label", EXPECTED_LABELS[locale]);
      await expect(backToTop).toHaveAttribute("title", EXPECTED_LABELS[locale]);
      await expect(backToTop).toHaveAttribute("aria-hidden", "true");

      // Scroll past 400px -> button becomes visible
      await page.evaluate(() => window.scrollTo({ top: 900, behavior: "instant" }));
      await expect(backToTop).toHaveAttribute("aria-hidden", "false");

      if (testInfo.project.name === "chromium" && vp.name === "desktop" && locale === "en") {
        await page.waitForTimeout(350);
        await page.screenshot({
          path: path.join(FINAL_PREVIEW_DIR, "back-to-top-visible.png"),
          fullPage: false,
        });
      }

      // Click Back to Top -> smoothly scrolls to top & disappears
      await backToTop.click();
      await page.waitForFunction(() => window.scrollY === 0, undefined, { timeout: 5000 });
      await expect(backToTop).toHaveAttribute("aria-hidden", "true");

      // Scroll down again, click navbar logo -> smoothly scrolls to top without reload
      await page.evaluate(() => window.scrollTo({ top: 900, behavior: "instant" }));
      await expect(backToTop).toHaveAttribute("aria-hidden", "false");
      await page.getByTestId("navbar-logo-link").click();
      await page.waitForFunction(() => window.scrollY === 0, undefined, { timeout: 5000 });
      const stillSameDoc = await page.evaluate(
        () => (window as unknown as { __anydoNoReload?: boolean }).__anydoNoReload === true
      );
      expect(stillSameDoc, `Logo click reloaded page on /${locale} (${vp.name})`).toBe(true);

      // From legal subpage, clicking logo navigates back to localized homepage
      await page.goto(`/${locale}/legal`, { waitUntil: "networkidle" });
      await page.getByTestId("navbar-logo-link").click();
      await expect(page).toHaveURL(new RegExp(`/${locale}$`));
    }
  }
});
