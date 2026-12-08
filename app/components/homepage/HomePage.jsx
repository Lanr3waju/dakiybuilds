'use client'

import HomePageHeader from './HomePageHeader'
import HomePageFooter from './HomePageFooter'
import HeroSection from './HeroSection'
import ProblemSection from './ProblemSection'
import AIIntelligenceSection from './AIIntelligenceSection'
import PlatformCollaborationSection from './PlatformCollaborationSection'
import WorkflowSection from './WorkflowSection'
import TrustSection from './TrustSection'
import PricingAndConversionSection from './PricingAndConversionSection'
import RequestDemoModal from './RequestDemoModal'

const HomeComponent = () => {
  return (
    <div className="relative min-h-screen bg-white text-slate-900 antialiased">
      <HomePageHeader />

      <main className="relative z-10">
        <HeroSection />
        <ProblemSection />
        <AIIntelligenceSection />
        <PlatformCollaborationSection />
        <WorkflowSection />
        <TrustSection />
        <PricingAndConversionSection />
      </main>

      <HomePageFooter />
      <RequestDemoModal />
    </div>
  )
}

export default HomeComponent
