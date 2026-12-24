import { ClosingCta } from "@/components/marketing/closing-cta";
import { Faq } from "@/components/marketing/faq";
import { Hero } from "@/components/marketing/hero";
import { Layers } from "@/components/marketing/layers";
import { Column, FullBand, Gap } from "@/components/marketing/page-bands";
import { Pricing } from "@/components/marketing/pricing";
import { SafetyTabs } from "@/components/marketing/safety-tabs";
import { SiteFooter } from "@/components/marketing/site-footer";
import { SiteHeader } from "@/components/marketing/site-header";
import { Stages } from "@/components/marketing/stages";
import { TemplatesPreview } from "@/components/marketing/templates-preview";
import { WorksWith } from "@/components/marketing/works-with";

// Ruled columns alternate with full-width bands, with dotted gaps between them.
export default function LandingPage() {
  return (
    <>
      <SiteHeader />
      <main>
        <Hero />
        <WorksWith />
        <div className="dot-grid">
          <Gap />
          <Column><Stages /></Column>
          <Gap />
          <FullBand dark><SafetyTabs /></FullBand>
          <Gap />
          <FullBand><Layers /></FullBand>
          <Gap />
          <Column><TemplatesPreview /></Column>
          <Gap />
          <Column><Pricing /></Column>
          <Gap />
          <Column><Faq /></Column>
          <Gap />
        </div>
        <ClosingCta />
      </main>
      <SiteFooter />
    </>
  );
}
