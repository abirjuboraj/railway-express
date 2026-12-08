import { Suspense } from "react"

import { PaymentResult } from "@/components/passenger/payment-result"

export default function PaymentCancelPage() {
  return (
    <Suspense fallback={<div className="grid min-h-svh place-items-center text-sm text-muted-foreground">Loading payment result…</div>}>
      <PaymentResult variant="cancel" />
    </Suspense>
  )
}
