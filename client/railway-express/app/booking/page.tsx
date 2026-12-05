import { Suspense } from "react"

import { BookingPageContent } from "@/components/passenger/booking-page-content"

export default function BookingPage() {
  return (
    <Suspense fallback={<div className="grid min-h-svh place-items-center bg-background text-sm text-muted-foreground">Loading booking…</div>}>
      <BookingPageContent />
    </Suspense>
  )
}
