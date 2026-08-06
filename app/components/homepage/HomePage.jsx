'use client'
import HomePageFooter from './HomePageFooter'
import HomePageHeader from './HomePageHeader'
import HeroSection from './HeroSection'
import WPMSPromoSection from './WPMSPromoSection'
import DakiybuildsPromoSection from './DakiybuildsPromoSection'
import HowItWorksSection from './HowItWorksSection'
import FAQSection from './FAQSection'
import GetStartedSection from './GetStartedSection'
import RequestDemoModal from './RequestDemoModal'

const HomeComponent = () => {
  return (
    <>
      <HomePageHeader />
      <main>
        <HeroSection />
        <WPMSPromoSection />
        <DakiybuildsPromoSection />
        <HowItWorksSection />
        <FAQSection />
        <GetStartedSection />
      </main>
      <HomePageFooter />
      <RequestDemoModal />
    </>
  )
}

export default HomeComponent
