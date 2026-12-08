import { Suspense } from "react"

import { PaymentPageContent } from "@/components/passenger/payment-page-content"

export default function PaymentPage() {
  return (
    <Suspense fallback={<div className="grid min-h-svh place-items-center bg-background text-sm text-muted-foreground">Loading payment…</div>}>
      <PaymentPageContent />
    </Suspense>
  )
}
