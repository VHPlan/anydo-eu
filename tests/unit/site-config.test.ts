import { afterEach, describe, expect, it } from "vitest";
import { DEFAULT_LOCALE, SUPPORTED_LOCALES, getDirectContact, siteConfig } from "@/config/site";

describe("siteConfig & direct contact resolution", () => {
  afterEach(() => {
    delete process.env.NEXT_PUBLIC_CONTACT_WHATSAPP;
    delete process.env.NEXT_PUBLIC_CONTACT_EMAIL;
  });

  it("keeps English as default with EN, DE, RO supported", () => {
    expect(DEFAULT_LOCALE).toBe("en");
    expect(SUPPORTED_LOCALES).toEqual(["en", "de", "ro"]);
    expect(siteConfig.brandName).toBe("ANYDO");
  });

  it("returns null links when WhatsApp and Email are not configured", () => {
    const contact = getDirectContact();
    expect(contact.whatsappHref).toBeNull();
    expect(contact.emailHref).toBeNull();
  });

  it("normalizes WhatsApp phone numbers and Email mailto links", () => {
    process.env.NEXT_PUBLIC_CONTACT_WHATSAPP = "+49 170 1234567";
    process.env.NEXT_PUBLIC_CONTACT_EMAIL = "studio@example.com";

    const contact = getDirectContact();
    expect(contact.whatsappHref).toBe("https://wa.me/491701234567");
    expect(contact.emailHref).toBe("mailto:studio@example.com");
  });
});
