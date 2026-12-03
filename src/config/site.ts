export const SUPPORTED_LOCALES = ["en", "de", "ro"] as const;
export type AppLocale = (typeof SUPPORTED_LOCALES)[number];
export const DEFAULT_LOCALE: AppLocale = "en";

export const CAPABILITY_IDS = [
  "webDevelopment",
  "softwareProgramming",
  "artificialIntelligence",
  "designCreative",
  "gamingCommunities",
  "digitalBusiness",
  "infrastructureIt",
  "marketingOnline",
  "researchProblemSolving",
  "streamingMultimedia",
] as const;

export type CapabilityId = (typeof CAPABILITY_IDS)[number];

export interface DirectContactConfig {
  whatsappHref: string | null;
  whatsappDisplay: string | null;
  emailHref: string | null;
  emailDisplay: string | null;
}

function cleanEnv(value: string | undefined): string {
  return (value ?? "").trim();
}

export function normalizeCanonicalSiteUrl(rawUrl: string | undefined): string {
  const cleaned = cleanEnv(rawUrl);
  if (!cleaned) return "https://anydo.eu";
  try {
    const parsed = new URL(cleaned.startsWith("http") ? cleaned : `https://${cleaned}`);
    if (parsed.hostname.toLowerCase() === "www.anydo.eu" || parsed.hostname.toLowerCase() === "anydo.eu") {
      parsed.protocol = "https:";
      parsed.hostname = "anydo.eu";
    }
    return parsed.origin;
  } catch {
    return "https://anydo.eu";
  }
}

export function getDirectContact(): DirectContactConfig {
  const rawWhatsapp = cleanEnv(process.env.NEXT_PUBLIC_CONTACT_WHATSAPP);
  const rawEmail = cleanEnv(process.env.NEXT_PUBLIC_CONTACT_EMAIL);

  const whatsappHref = rawWhatsapp
    ? rawWhatsapp.startsWith("http")
      ? rawWhatsapp
      : `https://wa.me/${rawWhatsapp.replace(/[^\d]/g, "")}`
    : null;

  const emailHref = rawEmail ? `mailto:${rawEmail}` : null;

  return {
    whatsappHref,
    whatsappDisplay: rawWhatsapp ? (rawWhatsapp.startsWith("http") ? "WhatsApp" : rawWhatsapp) : null,
    emailHref,
    emailDisplay: rawEmail || null,
  };
}

export interface LegalConfig {
  entityName: string;
  representative: string;
  address: string;
  cityCountry: string;
  email: string;
  phone: string;
  vatId: string;
  registerInfo: string;
  isComplete: boolean;
}

export function getLegalConfig(): LegalConfig {
  const entityName = cleanEnv(process.env.NEXT_PUBLIC_LEGAL_ENTITY_NAME);
  const representative = cleanEnv(process.env.NEXT_PUBLIC_LEGAL_REPRESENTATIVE);
  const address = cleanEnv(process.env.NEXT_PUBLIC_LEGAL_ADDRESS);
  const cityCountry = cleanEnv(process.env.NEXT_PUBLIC_LEGAL_CITY_COUNTRY);
  const email =
    cleanEnv(process.env.NEXT_PUBLIC_LEGAL_EMAIL) ||
    cleanEnv(process.env.NEXT_PUBLIC_CONTACT_EMAIL);
  const phone = cleanEnv(process.env.NEXT_PUBLIC_LEGAL_PHONE);
  const vatId = cleanEnv(process.env.NEXT_PUBLIC_LEGAL_VAT_ID);
  const registerInfo = cleanEnv(process.env.NEXT_PUBLIC_LEGAL_REGISTER_INFO);

  const isComplete = Boolean(entityName && address && cityCountry && email);

  return {
    entityName,
    representative,
    address,
    cityCountry,
    email,
    phone,
    vatId,
    registerInfo,
    isComplete,
  };
}

export const siteConfig = {
  brandName: "ANYDO",
  logoPrefix: "any",
  logoSuffix: "do.",
  tagline: "Anything. Everything. Online.",
  siteUrl: normalizeCanonicalSiteUrl(process.env.NEXT_PUBLIC_SITE_URL),
  defaultLocale: DEFAULT_LOCALE,
  locales: SUPPORTED_LOCALES,
  localeLabels: {
    en: "EN",
    de: "DE",
    ro: "RO",
  } as Record<AppLocale, string>,
  localeNames: {
    en: "English",
    de: "Deutsch",
    ro: "Română",
  } as Record<AppLocale, string>,
  capabilities: CAPABILITY_IDS,
  features: {
    showSelectedWorkEmptyState: false,
    enableCookieSettings: true,
  },
} as const;
