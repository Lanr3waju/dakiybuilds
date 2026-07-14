'use client'
import HomePageFooter from './HomePageFooter'
import HomePageHeader from './HomePageHeader'
import HeroSection from './HeroSection'
import WPMSPromoSection from './WPMSPromoSection'
import DakiybuildsPromoSection from './DakiybuildsPromoSection'
import PricingSection from './PricingSection'
import GetStartedSection from './GetStartedSection'

const HomeComponent = () => {
  return (
    <>
      <HomePageHeader />
      <main>
        <HeroSection />
        <WPMSPromoSection />
        <DakiybuildsPromoSection />
        <PricingSection />
        <GetStartedSection />
      </main>
      <HomePageFooter />
    </>
  )
}

export default HomeComponent
