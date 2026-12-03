import { FaqSection } from "@/components/passenger/faq-section"
import { HeroBanner } from "@/components/passenger/hero-banner"
import { PaymentSection } from "@/components/passenger/payment-section"
import { SiteFooter } from "@/components/passenger/site-footer"

export default function Page() {
  return (
    <>
      <HeroBanner />
      <PaymentSection />
      <FaqSection />
      <SiteFooter />
    </>
  )
}
