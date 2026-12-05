import { Suspense } from "react"
import { Check, TrainFront } from "lucide-react"
import Link from "next/link"

import { SigninForm } from "@/components/passenger/signin-form"

const benefits = ["Pick up saved bookings", "Find any PNR quickly", "Continue to sandbox payments"]

export default function SigninPage() {
  return (
    <main className="min-h-svh bg-background pt-24 sm:pt-28">
      <div className="mx-auto grid min-h-[calc(100svh-7rem)] max-w-6xl overflow-hidden border border-border sm:grid-cols-2">
        <section className="hidden bg-board px-10 py-14 text-board-foreground sm:flex sm:flex-col sm:justify-between">
          <Link href="/" className="inline-flex items-center gap-2.5" aria-label="Railway Express home">
            <span className="grid size-8 place-items-center rounded-md bg-amber text-board">
              <TrainFront className="size-4" strokeWidth={2.2} />
            </span>
            <span className="text-base font-semibold tracking-tight">Railway Express</span>
          </Link>

          <div>
            <h2 className="max-w-sm text-3xl font-semibold leading-tight tracking-tight">Welcome back.</h2>
            <p className="mt-4 max-w-sm text-sm leading-6 text-board-foreground/75">
              Sign in to see your bookings, PNRs, and journey plans in one place.
            </p>
            <ul className="mt-8 space-y-3">
              {benefits.map((benefit) => (
                <li key={benefit} className="flex items-start gap-2.5 text-sm text-board-foreground/85">
                  <span className="mt-0.5 grid size-4 shrink-0 place-items-center rounded-full bg-primary">
                    <Check className="size-3 text-primary-foreground" />
                  </span>
                  {benefit}
                </li>
              ))}
            </ul>
          </div>

          <p className="text-xs text-board-foreground/55">Independent demo — not affiliated with Bangladesh Railway.</p>
        </section>

        <section className="flex items-center justify-center px-5 py-12 sm:px-10">
          <Suspense fallback={<p className="text-sm text-muted-foreground">Loading sign in…</p>}>
            <SigninForm />
          </Suspense>
        </section>
      </div>
    </main>
  )
}
