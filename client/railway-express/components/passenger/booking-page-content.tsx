"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { useSearchParams } from "next/navigation"
import { ArrowLeft } from "lucide-react"

import { BookingForm } from "@/components/passenger/booking-form"
import type { ProfileUser } from "@/components/passenger/profile-form"
import { authClient } from "@/lib/auth-client"
import { api, type Train } from "@/lib/api"
import { cn } from "@/lib/utils"

const steps = ["Search", "Passengers", "Payment", "Ticket"]

function searchHref(params: URLSearchParams) {
  const query = new URLSearchParams()
  for (const key of ["from", "to", "date", "passengers"]) {
    const value = params.get(key)
    if (value) query.set(key, value)
  }
  return `/search?${query.toString()}`
}

export function BookingPageContent() {
  const params = useSearchParams()
  const trainId = params.get("trainId") ?? ""
  const from = params.get("from") ?? ""
  const to = params.get("to") ?? ""
  const date = params.get("date") ?? ""
  const initialPassengers = Number(params.get("passengers")) || 1

  const [train, setTrain] = useState<Train | null>(null)
  const [error, setError] = useState<string | null>(trainId ? null : "Select a train first.")
  const { data: session, isPending: sessionPending } = authClient.useSession()

  useEffect(() => {
    if (!trainId) return

    api.search
      .train(trainId)
      .then((result) => setTrain(result.data))
      .catch(() => setError("We couldn't load this train."))
  }, [trainId])

  return (
    <main className="min-h-svh bg-background pt-8">
      <div className="mx-auto max-w-6xl px-5 pb-20 sm:px-8">
        <ol className="flex flex-wrap items-center gap-3 text-xs text-muted-foreground">
          {steps.map((step, index) => (
            <li key={step} className="flex items-center gap-3">
              <span className="flex items-center gap-1.5">
                <span className={cn("grid size-5 place-items-center rounded-full border text-[10px]", index === 1 ? "border-primary bg-primary text-primary-foreground" : "border-border")}>
                  {index + 1}
                </span>
                {step}
              </span>
              {index < steps.length - 1 && <span className="h-px w-6 bg-border" aria-hidden="true" />}
            </li>
          ))}
        </ol>

        <Link href={searchHref(params)} className="mt-6 inline-flex items-center gap-1.5 text-xs font-medium text-primary hover:underline">
          <ArrowLeft className="size-3.5" />
          Back to results
        </Link>
        <p className="mt-1 text-xs text-muted-foreground">Your search stays filled in when you return.</p>

        {error && <p role="alert" className="mt-6 text-sm text-destructive">{error}</p>}
        {(!train || sessionPending) && !error && <p className="mt-6 text-sm text-muted-foreground">Loading booking…</p>}

        {train && session?.user && (
          <BookingForm
            key={`${train._id}-${session.user.id}`}
            train={train}
            user={session.user as ProfileUser}
            from={from}
            to={to}
            date={date}
            initialPassengers={initialPassengers}
            backHref={searchHref(params)}
          />
        )}
      </div>
    </main>
  )
}
