"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { useSearchParams } from "next/navigation"
import { AlertCircle, ArrowRight, CalendarDays, CheckCircle2, House, TrainFront, XCircle } from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { api, type Booking } from "@/lib/api"

type Variant = "success" | "fail" | "cancel"

const content = {
  success: {
    eyebrow: "PAYMENT RESULT",
    title: "Payment successful",
    description: "SSLCOMMERZ validated the payment and the booking was confirmed.",
    badge: "Success",
    icon: CheckCircle2,
    iconClass: "text-primary",
    badgeVariant: "default" as const,
  },
  fail: {
    eyebrow: "PAYMENT RESULT",
    title: "Payment failed",
    description: "No payment was completed and no seats were sold. You can try again while the hold is live.",
    badge: "Failed",
    icon: XCircle,
    iconClass: "text-destructive",
    badgeVariant: "destructive" as const,
  },
  cancel: {
    eyebrow: "PAYMENT RESULT",
    title: "Payment cancelled",
    description: "You cancelled at the SSLCOMMERZ page. No money moved and no seats were sold.",
    badge: "Cancelled",
    icon: AlertCircle,
    iconClass: "text-amber",
    badgeVariant: "secondary" as const,
  },
}

export function PaymentResult({ variant }: { variant: Variant }) {
  const params = useSearchParams()
  const bookingId = params.get("bookingId") ?? ""
  const transactionId = params.get("bank_tran_id") ?? ""
  const [booking, setBooking] = useState<Booking | null>(null)
  const [error, setError] = useState<string | null>(bookingId ? null : "No booking reference found.")
  const view = content[variant]
  const Icon = view.icon

  useEffect(() => {
    if (!bookingId) return
    api.bookings
      .get(bookingId)
      .then((result) => setBooking(result.data))
      .catch(() => setError("We couldn't load this booking."))
  }, [bookingId])

  return (
    <main className="min-h-svh bg-background pt-24 sm:pt-28">
      <div className="mx-auto max-w-4xl px-5 pb-20 sm:px-8">
        <div className="border border-border bg-card px-6 py-8 sm:px-8">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <p className="text-xs font-semibold tracking-[0.18em] text-primary">{view.eyebrow}</p>
              <div className="mt-4 flex items-center gap-3">
                <Icon className={`size-8 ${view.iconClass}`} />
                <h1 className="text-3xl font-semibold tracking-tight text-foreground">{view.title}</h1>
              </div>
              <p className="mt-3 max-w-xl text-sm leading-6 text-muted-foreground">{view.description}</p>
            </div>
            <Badge variant={view.badgeVariant}>{view.badge}</Badge>
          </div>

          {error && <p role="alert" className="mt-8 text-sm text-destructive">{error}</p>}
          {!booking && !error && <p className="mt-8 text-sm text-muted-foreground">Loading booking…</p>}

          {booking && (
            <div className="mt-8 grid gap-6 border-t border-border pt-6 sm:grid-cols-2">
              <div>
                <p className="text-xs text-muted-foreground">Booking ID</p>
                <p className="mt-1 break-all font-mono text-sm text-foreground">{String(booking._id)}</p>

                {variant === "success" && (
                  <>
                    <p className="mt-5 text-xs text-muted-foreground">Transaction ID</p>
                    <p className="mt-1 break-all font-mono text-sm text-foreground">{transactionId || "—"}</p>
                  </>
                )}

                <p className="mt-5 text-xs text-muted-foreground">Train</p>
                <p className="mt-1 flex items-center gap-2 text-sm font-medium">
                  <TrainFront className="size-4 text-primary" />
                  {booking.trainName}
                </p>
                <p className="font-mono text-xs text-muted-foreground">#{booking.trainNumber}</p>

                <p className="mt-5 text-xs text-muted-foreground">Booking status</p>
                <p className="mt-1 text-sm font-medium text-primary">{booking.status}</p>
              </div>

              <div>
                <p className="text-xs text-muted-foreground">Travellers</p>
                <ul className="mt-2 space-y-1 text-sm">
                  {booking.travellers.map((traveller, index) => (
                    <li key={index}>{traveller.fullName}</li>
                  ))}
                </ul>

                <p className="mt-5 text-xs text-muted-foreground">Total</p>
                <p className="mt-1 text-xl font-semibold tabular-nums text-foreground">{booking.totalBDT} BDT</p>

                <p className="mt-5 inline-flex items-center gap-2 text-xs text-muted-foreground">
                  <CalendarDays className="size-4 text-primary" />
                  {variant === "success" ? "Hold released after validation" : "Held until payment succeeds"}
                </p>
              </div>
            </div>
          )}

          <div className="mt-8 flex flex-wrap gap-3 border-t border-border pt-6">
            {variant !== "success" && booking && (
              <Link href={`/payment?bookingId=${encodeURIComponent(String(booking._id))}`}>
                <Button>
                  Back to payment
                  <ArrowRight className="size-4" />
                </Button>
              </Link>
            )}
            <Link href="/">
              <Button variant={variant === "success" ? "default" : "outline"}>
                <House className="size-4" />
                Back to home
              </Button>
            </Link>
          </div>

          <p className="mt-6 text-[11px] text-muted-foreground">
            Sandbox result — no real money moved. There is no refund or cancellation flow in this version.
          </p>
        </div>
      </div>
    </main>
  )
}
