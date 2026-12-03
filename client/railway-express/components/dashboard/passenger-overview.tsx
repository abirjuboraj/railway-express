"use client"

import { motion, useReducedMotion } from "framer-motion"
import { ArrowRight, CalendarDays, CheckCircle2, Sparkles, Ticket, Users } from "lucide-react"
import Link from "next/link"

const stats = [
  { label: "Upcoming journeys", value: "01", icon: CalendarDays },
  { label: "Confirmed tickets", value: "03", icon: Ticket },
  { label: "Seats booked", value: "02", icon: Users },
]

const recent = [
  { train: "Dhaka Express", route: "Dhaka → Chattogram", date: "12 Dec 2026", pnr: "K7M2QP", status: "Confirmed" },
  { train: "Parabat Express", route: "Dhaka → Sylhet", date: "18 Dec 2026", pnr: "P4R8TN", status: "Confirmed" },
  { train: "Northern Express", route: "Dhaka → Rajshahi", date: "21 Dec 2026", pnr: "N9L3WZ", status: "Pending" },
]

export function PassengerOverview() {
  const reduceMotion = useReducedMotion()
  const rise = {
    hidden: { opacity: 0, y: reduceMotion ? 0 : 14 },
    show: { opacity: 1, y: 0 },
  }

  return (
    <motion.div
      initial="hidden"
      animate="show"
      variants={{ hidden: {}, show: { transition: { staggerChildren: reduceMotion ? 0 : 0.08 } } }}
      className="space-y-8"
    >
      <motion.div variants={rise} className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-semibold tracking-tight text-foreground">Good to see you again.</h1>
          <p className="mt-2 text-sm text-muted-foreground">Here is a snapshot of your rail plans.</p>
        </div>
        <span className="rounded-md bg-secondary px-2.5 py-1 text-[11px] font-medium text-secondary-foreground">
          Sample data
        </span>
      </motion.div>

      <div className="grid gap-3 sm:grid-cols-3">
        {stats.map((stat) => {
          const Icon = stat.icon
          return (
            <motion.div
              key={stat.label}
              variants={rise}
              className="border border-border bg-card px-5 py-5 transition hover:border-primary/40"
            >
              <div className="flex items-center justify-between">
                <p className="text-xs text-muted-foreground">{stat.label}</p>
                <Icon className="size-4 text-primary" />
              </div>
              <p className="mt-4 text-3xl font-semibold tracking-tight tabular-nums text-foreground">{stat.value}</p>
            </motion.div>
          )
        })}
      </div>

      <motion.section
        variants={rise}
        aria-labelledby="next-journey"
        className="relative overflow-hidden bg-board px-6 py-8 text-board-foreground sm:px-8"
        style={{
          backgroundImage:
            "linear-gradient(rgba(247,244,236,0.05) 1px, transparent 1px), linear-gradient(90deg, rgba(247,244,236,0.05) 1px, transparent 1px)",
          backgroundSize: "28px 28px",
        }}
      >
        <div className="relative flex flex-wrap items-center justify-between gap-3">
          <h2 id="next-journey" className="text-lg font-semibold">
            Your next journey
          </h2>
          <span className="inline-flex items-center gap-1.5 text-xs text-amber">
            <Sparkles className="size-3.5" />
            Coming up
          </span>
        </div>

        <div className="relative mt-7 flex flex-wrap items-center gap-6">
          <div>
            <p className="text-[11px] text-board-foreground/60">From</p>
            <p className="text-2xl font-semibold tracking-tight">Dhaka</p>
            <p className="text-sm tabular-nums text-board-foreground/70">08:00 · 12 Dec</p>
          </div>
          <div className="h-px min-w-16 flex-1 bg-amber/60" aria-hidden="true" />
          <div className="text-right">
            <p className="text-[11px] text-board-foreground/60">To</p>
            <p className="text-2xl font-semibold tracking-tight">Chattogram</p>
            <p className="text-sm tabular-nums text-board-foreground/70">14:30 · 12 Dec</p>
          </div>
        </div>

        <div className="relative mt-7 flex flex-wrap items-center justify-between gap-4 border-t border-white/15 pt-5 text-sm">
          <span>Dhaka Express · PNR K7M2QP</span>
          <span className="inline-flex items-center gap-1.5 text-amber">
            <CheckCircle2 className="size-4" />
            Confirmed
          </span>
        </div>
      </motion.section>

      <div className="grid gap-6 lg:grid-cols-[1.4fr_0.6fr]">
        <motion.section variants={rise} aria-labelledby="recent-bookings" className="border border-border bg-card">
          <div className="flex items-center justify-between border-b border-border px-5 py-4">
            <h2 id="recent-bookings" className="text-sm font-semibold">
              Recent bookings
            </h2>
            <Link href="/dashboard/profile" className="inline-flex items-center gap-1 text-xs text-primary hover:underline">
              View profile
              <ArrowRight className="size-3.5" />
            </Link>
          </div>
          <div className="divide-y divide-border">
            {recent.map((booking) => (
              <div key={booking.pnr} className="flex flex-wrap items-center justify-between gap-3 px-5 py-4 text-sm">
                <div>
                  <p className="font-medium">{booking.train}</p>
                  <p className="mt-1 text-xs text-muted-foreground">{booking.route}</p>
                </div>
                <p className="text-xs tabular-nums text-muted-foreground">{booking.date}</p>
                <p className="font-mono text-xs text-foreground">{booking.pnr}</p>
                <p className="text-xs text-primary">{booking.status}</p>
              </div>
            ))}
          </div>
        </motion.section>

        <motion.aside variants={rise} className="border border-border bg-card px-5 py-5">
          <h2 className="text-sm font-semibold">Quick actions</h2>
          <p className="mt-2 text-xs leading-5 text-muted-foreground">Jump back into booking or review your details.</p>
          <div className="mt-5 space-y-2">
            <Link href="/#search" className="flex items-center justify-between rounded-md bg-secondary px-3 py-2.5 text-sm hover:bg-muted">
              Find trains
              <ArrowRight className="size-4 text-primary" />
            </Link>
            <Link href="/dashboard/profile" className="flex items-center justify-between rounded-md bg-secondary px-3 py-2.5 text-sm hover:bg-muted">
              Update profile
              <ArrowRight className="size-4 text-primary" />
            </Link>
          </div>
        </motion.aside>
      </div>
    </motion.div>
  )
}
