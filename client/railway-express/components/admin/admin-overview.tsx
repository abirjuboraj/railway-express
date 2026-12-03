"use client"

import { motion, useReducedMotion } from "framer-motion"
import { AlertCircle, CheckCircle2, Clock, Ticket, Users } from "lucide-react"
import Link from "next/link"

const stats = [
  { label: "Total bookings", value: "2,264", icon: Ticket, detail: "Across all operators" },
  { label: "Confirmed", value: "1,842", icon: CheckCircle2, detail: "Paid in sandbox" },
  { label: "Unpaid holds", value: "37", icon: Clock, detail: "Expire automatically" },
  { label: "Registered users", value: "1,482", icon: Users, detail: "1,441 passengers · 41 staff" },
]

const holds = [
  { name: "Sabbir Hossain", pnr: "b810", train: "Subarna Express", detail: "2 seats · Shayan Chai", left: "14m" },
  { name: "Lamia Karim", pnr: "b125", train: "Cox's Bazar Express", detail: "1 seat · Singha", left: "02m" },
  { name: "Tanvir Rahman", pnr: "b085", train: "Cox's Bazar Express", detail: "3 seats · Shayan Chai", left: "48m" },
]

const trains = [
  { name: "Sik City Express", number: "753", route: "Dhaka → Rajshahi", time: "14:45" },
  { name: "Parabat Express", number: "709", route: "Dhaka → Sylhet", time: "06:20" },
  { name: "Ekota Express", number: "705", route: "Dhaka → Dinajpur", time: "10:00" },
]

export function AdminOverview() {
  const reduceMotion = useReducedMotion()
  const rise = { hidden: { opacity: 0, y: reduceMotion ? 0 : 14 }, show: { opacity: 1, y: 0 } }

  return (
    <motion.div
      initial="hidden"
      animate="show"
      variants={{ hidden: {}, show: { transition: { staggerChildren: reduceMotion ? 0 : 0.08 } } }}
      className="space-y-8"
    >
      <motion.div variants={rise} className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-semibold tracking-tight text-foreground">Overview</h1>
          <p className="mt-2 text-sm text-muted-foreground">Platform totals across all operators.</p>
        </div>
        <span className="rounded-md bg-secondary px-2.5 py-1 text-[11px] font-medium text-secondary-foreground">
          Sample data
        </span>
      </motion.div>

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((stat) => {
          const Icon = stat.icon
          return (
            <motion.div key={stat.label} variants={rise} className="border border-border bg-card px-5 py-5">
              <div className="flex items-center justify-between">
                <p className="text-xs text-muted-foreground">{stat.label}</p>
                <Icon className="size-4 text-primary" />
              </div>
              <p className="mt-4 text-3xl font-semibold tracking-tight tabular-nums">{stat.value}</p>
              <p className="mt-1 text-[11px] text-muted-foreground">{stat.detail}</p>
            </motion.div>
          )
        })}
      </div>

      <div className="grid gap-6 xl:grid-cols-2">
        <motion.section variants={rise} aria-labelledby="catalog-section" className="border border-border bg-card">
          <div className="flex items-center justify-between border-b border-border px-5 py-4">
            <h2 id="catalog-section" className="text-sm font-semibold">
              Train catalog
            </h2>
            <Link href="/dashboard/trains" className="text-xs text-primary hover:underline">
              Manage trains
            </Link>
          </div>
          <div className="divide-y divide-border">
            {trains.map((train) => (
              <div key={train.number} className="flex flex-wrap items-center justify-between gap-3 px-5 py-4 text-sm">
                <div>
                  <p className="font-medium">{train.name}</p>
                  <p className="mt-1 text-xs text-muted-foreground">{train.route}</p>
                </div>
                <p className="text-xs tabular-nums text-muted-foreground">{train.time}</p>
                <span className="rounded-md bg-secondary px-2 py-1 text-[11px] text-secondary-foreground">Active</span>
              </div>
            ))}
          </div>
        </motion.section>

        <motion.section variants={rise} aria-labelledby="holds-section" className="border border-border bg-card">
          <div className="flex items-center justify-between border-b border-border px-5 py-4">
            <h2 id="holds-section" className="text-sm font-semibold">
              Unpaid holds
            </h2>
            <Link href="/dashboard/bookings" className="text-xs text-primary hover:underline">
              View bookings
            </Link>
          </div>
          <div className="divide-y divide-border">
            {holds.map((hold) => (
              <div key={hold.pnr} className="flex flex-wrap items-center justify-between gap-3 px-5 py-4 text-sm">
                <div>
                  <p className="font-medium">{hold.name}</p>
                  <p className="mt-1 text-xs text-muted-foreground">{hold.train} · {hold.detail}</p>
                </div>
                <span className="inline-flex items-center gap-1.5 text-xs text-amber">
                  <AlertCircle className="size-3.5" />
                  {hold.left} left
                </span>
              </div>
            ))}
          </div>
        </motion.section>
      </div>
    </motion.div>
  )
}
