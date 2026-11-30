import type { AppLocale } from "@/config/site";
import { LOCALE_COOKIE_NAME } from "@/i18n/routing";

export function persistLocalePreference(locale: AppLocale): void {
  if (typeof window === "undefined") return;
  const secureFlag = window.location.protocol === "https:" ? "; Secure" : "";
  window.document.cookie = `${LOCALE_COOKIE_NAME}=${locale}; Path=/; Max-Age=31536000; SameSite=Lax${secureFlag}`;
  try {
    window.localStorage.setItem(LOCALE_COOKIE_NAME, locale);
  } catch {
    // Ignore storage restrictions
  }
}
