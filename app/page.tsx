import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";
import MobileStickyCta from "@/components/MobileStickyCta";
import RevealObserver from "@/components/RevealObserver";
import Stage from "@/components/three/Stage";
import Hero from "@/components/sections/Hero";
import Marquee from "@/components/sections/Marquee";
import {
  BillsSection,
  InsightsSection,
  PaySection,
  RewardsSection,
  SecuritySection,
} from "@/components/sections/Features";
import AudienceSection from "@/components/sections/Audience";
import FinalCta from "@/components/sections/FinalCta";

export default function Home() {
  return (
    <>
      <SiteHeader />
      <main id="main" tabIndex={-1} className="overflow-x-clip focus:outline-none">
        <Hero />
        <Marquee />
        <PaySection />
        <InsightsSection />
        <RewardsSection />
        <BillsSection />
        <SecuritySection />
        <AudienceSection />
        <FinalCta />
      </main>
      <SiteFooter />
      <MobileStickyCta />
      <RevealObserver />
      <Stage />
    </>
  );
}
