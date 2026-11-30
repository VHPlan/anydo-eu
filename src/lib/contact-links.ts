import type { DirectContactConfig } from "@/config/site";

export function buildWhatsappHref(
  contact: DirectContactConfig,
  prefillMessage: string
): { href: string; external: boolean } {
  if (!contact.whatsappHref) {
    return { href: "#contact", external: false };
  }
  const separator = contact.whatsappHref.includes("?") ? "&" : "?";
  return {
    href: `${contact.whatsappHref}${separator}text=${encodeURIComponent(prefillMessage)}`,
    external: true,
  };
}

export function buildEmailHref(
  contact: DirectContactConfig,
  subject: string
): string {
  if (!contact.emailHref) {
    return "#contact";
  }
  const separator = contact.emailHref.includes("?") ? "&" : "?";
  return `${contact.emailHref}${separator}subject=${encodeURIComponent(subject)}`;
}
