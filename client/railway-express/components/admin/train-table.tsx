"use client"

import { useEffect, useMemo, useState } from "react"
import Link from "next/link"
import { Search, TrainFront } from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { Button, buttonVariants } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { api, type Train } from "@/lib/api"
import { cn } from "@/lib/utils"

type StatusFilter = "All" | "Active" | "Inactive"

function mockSeatsLeft(train: Train) {
  const seed = train.trainNumber.split("").reduce((sum, char) => sum + char.charCodeAt(0), 0)
  return 12 + (seed % 80)
}

export function TrainTable() {
  const [trains, setTrains] = useState<Train[]>([])
  const [error, setError] = useState<string | null>(null)
  const [query, setQuery] = useState("")
  const [status, setStatus] = useState<StatusFilter>("All")

  useEffect(() => {
    api.trains
      .list()
      .then((result) => setTrains(result.data))
      .catch(() => setError("We couldn't load trains. Check that the API server is running."))
  }, [])

  const filtered = useMemo(() => {
    const text = query.trim().toLowerCase()
    return trains.filter((train) => {
      const matchesText =
        !text ||
        [train.trainNumber, train.name, train.origin, train.destination, train.type]
          .join(" ")
          .toLowerCase()
          .includes(text)
      const matchesStatus = status === "All" || (status === "Active" ? train.isActive : !train.isActive)
      return matchesText && matchesStatus
    })
  }, [trains, query, status])

  const activeCount = trains.filter((train) => train.isActive).length

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="flex flex-wrap items-center gap-6">
          <div>
            <p className="text-xs text-muted-foreground">Total trains</p>
            <p className="mt-1 text-2xl font-semibold tracking-tight tabular-nums">{trains.length}</p>
          </div>
          <div>
            <p className="text-xs text-muted-foreground">Active</p>
            <p className="mt-1 text-2xl font-semibold tracking-tight tabular-nums text-primary">{activeCount}</p>
          </div>
          <div>
            <p className="text-xs text-muted-foreground">Showing</p>
            <p className="mt-1 text-2xl font-semibold tracking-tight tabular-nums">{filtered.length}</p>
          </div>
        </div>
        <Link href="/dashboard/trains/add" className={cn(buttonVariants({ size: "sm" }))}>
          Add train
        </Link>
      </div>

      <div className="flex flex-wrap items-center gap-3 border border-border bg-card px-4 py-3">
        <div className="relative min-w-56 flex-1">
          <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search number, name or route"
            className="pl-9"
            aria-label="Search trains"
          />
        </div>
        <div className="flex gap-1.5">
          {(["All", "Active", "Inactive"] as StatusFilter[]).map((value) => (
            <Button
              key={value}
              type="button"
              size="sm"
              variant={status === value ? "default" : "outline"}
              onClick={() => setStatus(value)}
            >
              {value}
            </Button>
          ))}
        </div>
      </div>

      {error && <p role="alert" className="text-xs text-destructive">{error}</p>}

      <div className="overflow-hidden border border-border bg-card shadow-[0_1px_2px_rgba(30,42,38,0.04)]">
        <Table>
          <TableHeader className="bg-muted/60">
            <TableRow className="hover:bg-transparent">
              <TableHead className="sticky top-0">Number</TableHead>
              <TableHead className="sticky top-0">Train</TableHead>
              <TableHead className="sticky top-0">Route</TableHead>
              <TableHead className="sticky top-0">Times</TableHead>
              <TableHead className="sticky top-0">Type</TableHead>
              <TableHead className="sticky top-0">Fare</TableHead>
              <TableHead className="sticky top-0">Seats left</TableHead>
              <TableHead className="sticky top-0">Status</TableHead>
              <TableHead className="sticky top-0 text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filtered.length === 0 && (
              <TableRow>
                <TableCell colSpan={9}>
                  <div className="flex flex-col items-center justify-center gap-2 py-12 text-center">
                    <TrainFront className="size-6 text-muted-foreground" />
                    <p className="text-sm font-medium">No trains found</p>
                    <p className="text-xs text-muted-foreground">Try a different search or add a new train.</p>
                  </div>
                </TableCell>
              </TableRow>
            )}
            {filtered.map((train) => {
              const seats = mockSeatsLeft(train)
              return (
                <TableRow key={train._id} className="group transition-colors hover:bg-muted/40">
                  <TableCell className="font-mono text-xs text-primary">{train.trainNumber}</TableCell>
                  <TableCell className="font-medium">{train.name}</TableCell>
                  <TableCell>
                    <span className="text-foreground">{train.origin}</span>
                    <span className="mx-1.5 text-muted-foreground">→</span>
                    <span className="text-foreground">{train.destination}</span>
                  </TableCell>
                  <TableCell className="tabular-nums text-muted-foreground">
                    {train.departureTime}–{train.arrivalTime}
                  </TableCell>
                  <TableCell>
                    <Badge variant="outline">{train.type}</Badge>
                  </TableCell>
                  <TableCell className="font-medium tabular-nums">{train.fareBDT} BDT</TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <span className="w-8 tabular-nums">{seats}</span>
                      <span className="h-1.5 w-14 overflow-hidden rounded-full bg-muted">
                        <span
                          className="block h-full rounded-full bg-primary"
                          style={{ width: `${Math.min(100, seats)}%` }}
                        />
                      </span>
                      <span className="text-[10px] text-muted-foreground">mock</span>
                    </div>
                  </TableCell>
                  <TableCell>
                    <Badge variant={train.isActive ? "default" : "secondary"}>
                      {train.isActive ? "Active" : "Inactive"}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <div className="flex justify-end gap-1.5 opacity-70 transition-opacity group-hover:opacity-100">
                      <Button type="button" size="sm" variant="outline" title="Visual only">Update</Button>
                      <Button type="button" size="sm" variant="outline" title="Visual only">Delete</Button>
                      <Button type="button" size="sm" variant="ghost" title="Visual only">View</Button>
                    </div>
                  </TableCell>
                </TableRow>
              )
            })}
          </TableBody>
        </Table>
      </div>
    </div>
  )
}
