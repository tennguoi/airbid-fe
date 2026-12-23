import { Hero } from './sections/Hero'
import { FeaturedAuctions } from './sections/FeaturedAuctions'
import { HowItWorks } from './sections/HowItWorks'
import { AudienceSplit } from './sections/AudienceSplit'
import { TrustSection } from './sections/TrustSection'
import { CtaBanner } from '../../components/common/CtaBanner'
import './home.css'

export function HomePage() {
  return (
    <>
      <Hero />
      <FeaturedAuctions />
      <HowItWorks />
      <AudienceSplit />
      <TrustSection />
      <CtaBanner />
    </>
  )
}
