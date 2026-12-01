import { setRequestLocale } from "next-intl/server";
import { getDirectContact } from "@/config/site";
import { HeroSection } from "@/components/sections/HeroSection";
import { BrandStatementSection } from "@/components/sections/BrandStatementSection";
import { CapabilitiesSection } from "@/components/sections/CapabilitiesSection";
import { SelectedWorkSection } from "@/components/sections/SelectedWorkSection";
import { AboutSection } from "@/components/sections/AboutSection";
import { ContactSection } from "@/components/sections/ContactSection";

export default async function HomePage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const contact = getDirectContact();

  return (
    <>
      <link
        rel="preload"
        as="image"
        href="/images/hero-cinematic-mobile.avif"
        type="image/avif"
        media="(max-width: 767px)"
        fetchPriority="high"
      />
      <link
        rel="preload"
        as="image"
        href="/images/hero-cinematic.avif"
        type="image/avif"
        media="(min-width: 768px)"
        fetchPriority="high"
      />
      <HeroSection contact={contact} />
      <BrandStatementSection />
      <CapabilitiesSection />
      <SelectedWorkSection />
      <AboutSection />
      <ContactSection contact={contact} />
    </>
  );
}
