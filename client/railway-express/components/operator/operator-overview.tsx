"use client"

import { motion, useReducedMotion } from "framer-motion"
import { AlertCircle, CalendarDays, CheckCircle2, Ticket, TrainFront } from "lucide-react"
import Link from "next/link"

import { Badge } from "@/components/ui/badge"
import { Button, buttonVariants } from "@/components/ui/button"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { cn } from "@/lib/utils"

const stats = [
  { label: "Revenue", value: "৳1,581,252", detail: "1702 paid bookings", icon: Ticket, highlight: true },
  { label: "Seats sold", value: "2,316", detail: "Paid seats across all trips", icon: CheckCircle2 },
  { label: "Trains", value: "4", detail: "2 published · 1 pending · 1 rejected", icon: TrainFront },
  { label: "Upcoming trips", value: "44", detail: "Scheduled from today", icon: CalendarDays },
]

const attention = [
  { title: "Waiting for approval", text: "Sik City Express #753. Trips stay hidden until an admin publishes it.", action: "View in My trains", tone: "warning" },
  { title: "Rejected", text: "Parabat Express #709. Edit the details and submit it again.", action: "Edit train", tone: "danger" },
  { title: "Snigdha is full", text: "Cox's Bazar Express. Wed 18 Nov · 120/120 seats sold.", action: "View passengers", tone: "info" },
]

const departures = [
  { date: "Wed, 18 Nov 2026", time: "22:30 → 07:20", train: "Cox's Bazar Express", route: "DHK → CXB", sold: "412/480", paid: "532", revenue: "৳447,740" },
  { date: "Thu, 19 Nov 2026", time: "16:30 → 21:40", train: "Subarna Express", route: "DHK → CTG", sold: "286/540", paid: "327", revenue: "৳147,687" },
  { date: "Thu, 19 Nov 2026", time: "22:30 → 07:20", train: "Cox's Bazar Express", route: "DHK → CXB", sold: "196/480", paid: "262", revenue: "৳223,690" },
  { date: "Fri, 20 Nov 2026", time: "16:30 → 21:40", train: "Subarna Express", route: "DHK → CTG", sold: "162/540", paid: "114", revenue: "৳50,634" },
]

export function OperatorOverview() {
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
          <h1 className="text-3xl font-semibold tracking-tight text-foreground">Operator dashboard</h1>
          <p className="mt-2 text-sm text-muted-foreground">Totals across all of your trains.</p>
        </div>
        <div className="flex items-center gap-3">
          <Badge variant="secondary">Sample data</Badge>
          <Link href="/dashboard/trains/add" className={cn(buttonVariants({ size: "sm" }))}>
            Add train
          </Link>
        </div>
      </motion.div>

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((stat) => {
          const Icon = stat.icon
          return (
            <motion.div
              key={stat.label}
              variants={rise}
              className={cn(
                "border border-border px-5 py-5",
                stat.highlight ? "bg-board text-board-foreground" : "bg-card text-foreground"
              )}
            >
              <div className="flex items-center justify-between">
                <p className={cn("text-xs", stat.highlight ? "text-board-foreground/70" : "text-muted-foreground")}>
                  {stat.label}
                </p>
                <Icon className={cn("size-4", stat.highlight ? "text-amber" : "text-primary")} />
              </div>
              <p className="mt-4 text-2xl font-semibold tracking-tight tabular-nums">{stat.value}</p>
              <p className={cn("mt-1 text-[11px]", stat.highlight ? "text-board-foreground/60" : "text-muted-foreground")}>
                {stat.detail}
              </p>
            </motion.div>
          )
        })}
      </div>

      <motion.section variants={rise} aria-labelledby="attention">
        <h2 id="attention" className="text-sm font-semibold">Needs attention</h2>
        <div className="mt-4 grid gap-3 md:grid-cols-3">
          {attention.map((item) => (
            <div key={item.title} className="border border-border bg-card px-5 py-4">
              <div className="flex items-center gap-2">
                <AlertCircle className={cn("size-4", item.tone === "danger" ? "text-destructive" : "text-amber")} />
                <p className="text-sm font-medium">{item.title}</p>
              </div>
              <p className="mt-2 text-xs leading-5 text-muted-foreground">{item.text}</p>
              <Link href="/dashboard/trains" className="mt-3 inline-flex text-xs font-medium text-primary hover:underline">
                {item.action}
              </Link>
            </div>
          ))}
        </div>
      </motion.section>

      <motion.section variants={rise} aria-labelledby="departures">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 id="departures" className="text-sm font-semibold">Next departures</h2>
          <Button type="button" size="sm" variant="outline" title="Visual only">All trips</Button>
        </div>
        <p className="mt-1 text-xs text-muted-foreground">Seats sold and left per class, and revenue per trip.</p>

        <div className="mt-4 overflow-hidden border border-border bg-card">
          <Table>
            <TableHeader className="bg-muted/60">
              <TableRow className="hover:bg-transparent">
                <TableHead>Date</TableHead>
                <TableHead>Train</TableHead>
                <TableHead>Seats sold / capacity</TableHead>
                <TableHead>Paid seats</TableHead>
                <TableHead>Revenue</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Passengers</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {departures.map((trip) => (
                <TableRow key={`${trip.date}-${trip.train}`} className="hover:bg-muted/40">
                  <TableCell>
                    <span className="block text-sm">{trip.date}</span>
                    <span className="block text-xs tabular-nums text-muted-foreground">{trip.time}</span>
                  </TableCell>
                  <TableCell>
                    <span className="block font-medium">{trip.train}</span>
                    <span className="block text-xs text-muted-foreground">{trip.route}</span>
                  </TableCell>
                  <TableCell className="tabular-nums">{trip.sold}</TableCell>
                  <TableCell className="tabular-nums">{trip.paid}</TableCell>
                  <TableCell className="font-medium tabular-nums">{trip.revenue}</TableCell>
                  <TableCell><Badge variant="outline">Scheduled</Badge></TableCell>
                  <TableCell><Button type="button" size="sm" variant="ghost" title="Visual only">Passengers</Button></TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </motion.section>
    </motion.div>
  )
}
