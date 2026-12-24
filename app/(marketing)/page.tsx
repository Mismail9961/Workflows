import { ClosingCta } from "@/components/marketing/closing-cta";
import { Faq } from "@/components/marketing/faq";
import { Hero } from "@/components/marketing/hero";
import { Layers } from "@/components/marketing/layers";
import { Pricing } from "@/components/marketing/pricing";
import { SafetyTabs } from "@/components/marketing/safety-tabs";
import { SiteFooter } from "@/components/marketing/site-footer";
import { SiteHeader } from "@/components/marketing/site-header";
import { Stages } from "@/components/marketing/stages";
import { TemplatesPreview } from "@/components/marketing/templates-preview";
import { WorksWith } from "@/components/marketing/works-with";

export default function LandingPage() {
  return (
    <>
      <SiteHeader />
      <main>
        <Hero />
        <WorksWith />
        {/* The ruled column: content sits between two vertical lines, with dots in the margins. */}
        <div className="dot-grid">
          <div className="mx-auto max-w-wide border-x bg-background">
            <Stages />
            <SafetyTabs />
            <Layers />
            <TemplatesPreview />
            <Pricing />
            <Faq />
          </div>
        </div>
        <ClosingCta />
      </main>
      <SiteFooter />
    </>
  );
}
