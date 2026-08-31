'use client'

import HomePageHeader from './HomePageHeader'
import HomePageFooter from './HomePageFooter'
import HeroSection from './HeroSection'
import WPMSPromoSection from './WPMSPromoSection'
import DakiybuildsPromoSection from './DakiybuildsPromoSection'
import HowItWorksSection from './HowItWorksSection'
import FAQSection from './FAQSection'
import GetStartedSection from './GetStartedSection'
import RequestDemoModal from './RequestDemoModal'
import ContinuousBlueprintRail from './ContinuousBlueprintRail'

const HomeComponent = () => {
  return (
    <div className="bg-blueprint-grid relative min-h-screen bg-canvas">
      <HomePageHeader />

      {/* Architectural Drafting Rail (Throughline spine on desktop) */}
      <ContinuousBlueprintRail />

      {/* Unrolling Continuous Blueprint Document */}
      <main className="relative z-10 xl:pl-16">
        <HeroSection />
        <WPMSPromoSection />
        <DakiybuildsPromoSection />
        <HowItWorksSection />
        <FAQSection />
        <GetStartedSection />
      </main>

      <HomePageFooter />
      <RequestDemoModal />
    </div>
  )
}

export default HomeComponent
