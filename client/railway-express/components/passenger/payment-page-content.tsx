"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { useSearchParams } from "next/navigation"
import { ArrowLeft, ArrowRight, CalendarDays, CreditCard, TrainFront } from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { api, type Booking } from "@/lib/api"

export function PaymentPageContent() {
  const params = useSearchParams()
  const bookingId = params.get("bookingId") ?? ""
  const [booking, setBooking] = useState<Booking | null>(null)
  const [error, setError] = useState<string | null>(bookingId ? null : "No booking selected.")
  const [paying, setPaying] = useState(false)

  useEffect(() => {
    if (!bookingId) return
    api.bookings
      .get(bookingId)
      .then((result) => setBooking(result.data))
      .catch(() => setError("We couldn't load this booking."))
  }, [bookingId])

  async function handlePay() {
    if (!bookingId) return
    setPaying(true)
    setError(null)

    try {
      const result = await api.payments.init(bookingId)
      if (!result.data.gatewayUrl) {
        setError("SSLCOMMERZ did not return a gateway URL.")
        return
      }
      window.location.href = result.data.gatewayUrl
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "We couldn't start payment.")
    } finally {
      setPaying(false)
    }
  }

  return (
    <main className="min-h-svh bg-background pt-24 sm:pt-28">
      <div className="mx-auto max-w-5xl px-5 pb-20 sm:px-8">
        <Link href="/" className="inline-flex items-center gap-1.5 text-xs font-medium text-primary hover:underline">
          <ArrowLeft className="size-3.5" />
          Back to home
        </Link>

        <div className="mt-6 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-semibold tracking-[0.18em] text-primary">PAYMENT</p>
            <h1 className="mt-3 text-3xl font-semibold tracking-tight text-foreground">Review your booking</h1>
            <p className="mt-2 text-sm text-muted-foreground">Check the details before continuing to SSLCOMMERZ sandbox.</p>
          </div>
          <Badge variant="secondary">Sandbox only · no real money</Badge>
        </div>

        {error && <p role="alert" className="mt-8 text-sm text-destructive">{error}</p>}
        {!booking && !error && <p className="mt-8 text-sm text-muted-foreground">Loading booking…</p>}

        {booking && (
          <div className="mt-8 grid gap-6 lg:grid-cols-[1.4fr_0.6fr]">
            <div className="space-y-6">
              <section className="border border-border bg-card px-5 py-5">
                <div className="flex items-center justify-between gap-3">
                  <h2 className="text-sm font-semibold">Journey</h2>
                  <Badge variant="outline">{booking.status}</Badge>
                </div>
                <p className="mt-4 text-lg font-semibold text-foreground">{booking.trainName}</p>
                <p className="font-mono text-xs text-muted-foreground">Train #{booking.trainNumber}</p>
                <div className="mt-5 flex items-center gap-3 text-sm text-muted-foreground">
                  <TrainFront className="size-4 text-primary" />
                  {booking.trainId}
                </div>
                <p className="mt-3 inline-flex items-center gap-2 text-xs text-muted-foreground">
                  <CalendarDays className="size-4 text-primary" />
                  Held until payment is validated
                </p>
              </section>

              <section className="border border-border bg-card px-5 py-5">
                <h2 className="text-sm font-semibold">Travellers</h2>
                <div className="mt-4 divide-y divide-border">
                  {booking.travellers.map((traveller, index) => (
                    <div key={index} className="flex flex-wrap items-center justify-between gap-3 py-3 text-sm first:pt-0">
                      <div>
                        <p className="font-medium">{traveller.fullName}</p>
                        <p className="text-xs text-muted-foreground">{traveller.age} years · {traveller.gender}</p>
                      </div>
                      {traveller.idNumber && <p className="font-mono text-xs text-muted-foreground">{traveller.idNumber}</p>}
                    </div>
                  ))}
                </div>
              </section>

              <section className="border border-border bg-card px-5 py-5">
                <h2 className="text-sm font-semibold">Contact</h2>
                <p className="mt-3 text-sm text-muted-foreground">{booking.contactEmail}</p>
                <p className="text-sm text-muted-foreground">{booking.contactPhone}</p>
              </section>
            </div>

            <aside className="h-fit border border-border bg-card px-5 py-5">
              <h2 className="text-sm font-semibold">Payment summary</h2>
              <div className="mt-4 space-y-3 text-sm">
                <div className="flex items-center justify-between">
                  <span className="text-muted-foreground">Tickets</span>
                  <span className="font-medium tabular-nums">{booking.quantity}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-muted-foreground">Fare per ticket</span>
                  <span className="font-medium tabular-nums">{booking.farePerTicketBDT} BDT</span>
                </div>
                <div className="flex items-center justify-between border-t border-border pt-3">
                  <span className="font-medium">Total</span>
                  <span className="text-lg font-semibold tabular-nums">{booking.totalBDT} BDT</span>
                </div>
              </div>

              <Button type="button" onClick={handlePay} disabled={paying} className="mt-6 w-full gap-2">
                {paying ? "Opening gateway…" : "Pay now"}
                {!paying && <ArrowRight className="size-4" />}
              </Button>

              <p className="mt-4 inline-flex items-start gap-2 text-[11px] leading-5 text-muted-foreground">
                <CreditCard className="mt-0.5 size-3.5 shrink-0 text-primary" />
                You will be redirected to SSLCOMMERZ sandbox. Do not enter real card details.
              </p>
            </aside>
          </div>
        )}
      </div>
    </main>
  )
}
