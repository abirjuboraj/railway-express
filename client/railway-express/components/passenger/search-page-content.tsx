"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { useSearchParams } from "next/navigation"
import { CalendarDays, MapPin, Search, TrainFront, Users } from "lucide-react"

import { SearchPanel } from "@/components/passenger/search-panel"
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
import { authClient } from "@/lib/auth-client"
import { api, type Train } from "@/lib/api"
import { cn } from "@/lib/utils"

function mockSeatsLeft(train: Train) {
  const seed = train.trainNumber.split("").reduce((sum, char) => sum + char.charCodeAt(0), 0)
  return 12 + (seed % 80)
}

export function SearchPageContent() {
  const params = useSearchParams()
  const from = params.get("from") ?? ""
  const to = params.get("to") ?? ""
  const date = params.get("date") ?? ""
  const passengers = Number(params.get("passengers")) || 1

  const [trains, setTrains] = useState<Train[]>([])
  const [loading, setLoading] = useState(Boolean(from && to))
  const [error, setError] = useState<string | null>(null)
  const { data: session, isPending: sessionPending } = authClient.useSession()

  useEffect(() => {
    if (!from || !to) return

    api.search
      .trains({ from, to, date, passengers })
      .then((result) => setTrains(result.data))
      .catch(() => setError("We couldn't load trains. Check that the API server is running."))
      .finally(() => setLoading(false))
  }, [from, to, date, passengers])

  function bookingHref(trainId: string) {
    const query = new URLSearchParams({
      from,
      to,
      date,
      passengers: String(passengers),
      trainId,
    })
    const bookingUrl = `/booking?${query.toString()}`
    return session?.user ? bookingUrl : `/signin?callbackURL=${encodeURIComponent(bookingUrl)}`
  }

  return (
    <main className="min-h-svh bg-background pt-24 sm:pt-28">
      <div className="mx-auto max-w-6xl px-5 pb-20 sm:px-8">
        <div>
          <p className="text-xs font-semibold tracking-[0.18em] text-primary">FIND A JOURNEY</p>
          <h1 className="mt-3 text-3xl font-semibold tracking-tight text-foreground">Search trains</h1>
          <p className="mt-2 text-sm text-muted-foreground">Adjust your trip details and search again.</p>
        </div>

        <div className="mt-8">
          <SearchPanel initialValues={{ from, to, date, passengers }} />
        </div>

        <section className="mt-8">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-lg font-semibold text-foreground">Available trains</h2>
            <Badge variant="secondary">Date shown only — schedules later</Badge>
          </div>

          <div className="mt-4 flex flex-wrap gap-x-8 gap-y-3 text-sm text-muted-foreground">
            <span className="inline-flex items-center gap-2">
              <MapPin className="size-4 text-primary" />
              {from} → {to}
            </span>
            <span className="inline-flex items-center gap-2">
              <CalendarDays className="size-4 text-primary" />
              {date || "Date not set"}
            </span>
            <span className="inline-flex items-center gap-2">
              <Users className="size-4 text-primary" />
              {passengers} passenger{passengers > 1 ? "s" : ""}
            </span>
          </div>

          {error && <p role="alert" className="mt-4 text-xs text-destructive">{error}</p>}

          <div className="mt-5 overflow-hidden border border-border bg-card">
            <Table>
              <TableHeader className="bg-muted/60">
                <TableRow className="hover:bg-transparent">
                  <TableHead>Train</TableHead>
                  <TableHead>Departure</TableHead>
                  <TableHead>Arrival</TableHead>
                  <TableHead>Fare</TableHead>
                  <TableHead>Seats left</TableHead>
                  <TableHead className="text-right">Action</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {loading && (
                  <TableRow>
                    <TableCell colSpan={6} className="text-center text-sm text-muted-foreground">Loading trains…</TableCell>
                  </TableRow>
                )}
                {!loading && trains.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={6}>
                      <div className="flex flex-col items-center gap-2 py-12 text-center">
                        <Search className="size-6 text-muted-foreground" />
                        <p className="text-sm font-medium">No trains found</p>
                        <p className="text-xs text-muted-foreground">Try another route or date.</p>
                      </div>
                    </TableCell>
                  </TableRow>
                )}
                {!loading && trains.map((train) => (
                  <TableRow key={train._id} className="hover:bg-muted/40">
                    <TableCell>
                      <span className="flex items-center gap-2 font-medium">
                        <TrainFront className="size-4 text-primary" />
                        {train.name}
                      </span>
                      <span className="font-mono text-xs text-muted-foreground">{train.trainNumber}</span>
                    </TableCell>
                    <TableCell className="tabular-nums">{train.departureTime}</TableCell>
                    <TableCell className="tabular-nums">{train.arrivalTime}</TableCell>
                    <TableCell className="font-medium tabular-nums">{train.fareBDT} BDT</TableCell>
                    <TableCell className="tabular-nums">{mockSeatsLeft(train)} <span className="text-[10px] text-muted-foreground">mock</span></TableCell>
                    <TableCell className="text-right">
                      {sessionPending ? (
                        <Button type="button" size="sm" variant="outline" disabled>
                          Loading
                        </Button>
                      ) : (
                        <Link href={bookingHref(String(train._id))} className={cn(buttonVariants({ size: "sm" }))}>
                          Select
                        </Link>
                      )}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </section>
      </div>
    </main>
  )
}
