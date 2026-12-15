import type { Metadata } from "next";
import { FaqSection } from "@/components/marketing/faq-section";
import { FinalCtaSection } from "@/components/marketing/final-cta-section";
import { HeroSection } from "@/components/marketing/hero-section";
import { HowItWorksSection } from "@/components/marketing/how-it-works-section";
import { PricingSection } from "@/components/marketing/pricing-section";
import { PrivacySection } from "@/components/marketing/privacy-section";
import { SyncSection } from "@/components/marketing/sync-section";

export const metadata: Metadata = {
  title: { absolute: "Motion · Suivi de candidatures gratuit" },
  description:
    "Vos candidatures et vos réponses de recruteurs, rangées au même endroit. Gratuit, sans carte bancaire.",
};

export default function HomePage() {
  return (
    <>
      <HeroSection />
      <HowItWorksSection />
      <SyncSection />
      <PrivacySection />
      <PricingSection />
      <FaqSection />
      <FinalCtaSection />
    </>
  );
}
