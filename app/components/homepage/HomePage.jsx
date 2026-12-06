'use client'

import HomePageHeader from './HomePageHeader'
import HomePageFooter from './HomePageFooter'
import HeroSection from './HeroSection'
import ProductShowcaseSection from './ProductShowcaseSection'
import HowItWorksSection from './HowItWorksSection'
import ComparisonSection from './ComparisonSection'
import GetStartedSection from './GetStartedSection'
import RequestDemoModal from './RequestDemoModal'

const HomeComponent = () => {
  return (
    <div className="relative min-h-screen bg-canvas text-concrete">
      <HomePageHeader />

      <main className="relative z-10 mx-auto max-w-7xl">
        <HeroSection />
        <ProductShowcaseSection />
        <HowItWorksSection />
        <ComparisonSection />
        <GetStartedSection />
      </main>

      <HomePageFooter />
      <RequestDemoModal />
    </div>
  )
}

export default HomeComponent
