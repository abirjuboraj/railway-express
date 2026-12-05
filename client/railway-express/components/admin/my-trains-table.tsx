"use client"

import { useEffect, useState } from "react"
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

function mockSeatsLeft(train: Train) {
  const seed = train.trainNumber.split("").reduce((sum, char) => sum + char.charCodeAt(0), 0)
  return 12 + (seed % 80)
}

export function MyTrainsTable() {
  const [trains, setTrains] = useState<Train[]>([])
  const [query, setQuery] = useState("")
  const [error, setError] = useState<string | null>(null)
  const [busyId, setBusyId] = useState<string | null>(null)

  useEffect(() => {
    api.trains
      .list()
      .then((result) => setTrains(result.data))
      .catch(() => setError("We couldn't load trains. Check that the API server is running."))
  }, [])

  const filtered = trains.filter((train) => {
    const text = query.trim().toLowerCase()
    return !text || [train.trainNumber, train.name, train.origin, train.destination].join(" ").toLowerCase().includes(text)
  })

  async function handleDelete(train: Train) {
    if (!train._id) return
    if (!window.confirm(`Deactivate ${train.name}? It will disappear from public search.`)) return

    setBusyId(train._id)
    setError(null)
    try {
      const result = await api.trains.deactivate(train._id)
      setTrains((current) => current.map((item) => (item._id === train._id ? result.data : item)))
    } catch {
      setError("We couldn't deactivate that train.")
    } finally {
      setBusyId(null)
    }
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs text-muted-foreground">My trains</p>
          <p className="mt-1 text-2xl font-semibold tracking-tight tabular-nums">{trains.length}</p>
        </div>
        <Link href="/dashboard/trains/add" className={cn(buttonVariants({ size: "sm" }))}>
          Add train
        </Link>
      </div>

      <div className="relative max-w-sm">
        <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Search my trains"
          className="pl-9"
          aria-label="Search my trains"
        />
      </div>

      {error && <p role="alert" className="text-xs text-destructive">{error}</p>}

      <div className="overflow-hidden border border-border bg-card shadow-[0_1px_2px_rgba(30,42,38,0.04)]">
        <Table>
          <TableHeader className="bg-muted/60">
            <TableRow className="hover:bg-transparent">
              <TableHead>Number</TableHead>
              <TableHead>Train</TableHead>
              <TableHead>Route</TableHead>
              <TableHead>Times</TableHead>
              <TableHead>Fare</TableHead>
              <TableHead>Seats left</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filtered.length === 0 && (
              <TableRow>
                <TableCell colSpan={8}>
                  <div className="flex flex-col items-center gap-2 py-12 text-center">
                    <TrainFront className="size-6 text-muted-foreground" />
                    <p className="text-sm font-medium">No trains found</p>
                    <p className="text-xs text-muted-foreground">Add a train to see it here.</p>
                  </div>
                </TableCell>
              </TableRow>
            )}
            {filtered.map((train) => (
              <TableRow key={train._id} className="group transition-colors hover:bg-muted/40">
                <TableCell className="font-mono text-xs text-primary">{train.trainNumber}</TableCell>
                <TableCell className="font-medium">{train.name}</TableCell>
                <TableCell>{train.origin} → {train.destination}</TableCell>
                <TableCell className="tabular-nums text-muted-foreground">{train.departureTime}–{train.arrivalTime}</TableCell>
                <TableCell className="font-medium tabular-nums">{train.fareBDT} BDT</TableCell>
                <TableCell className="tabular-nums">{mockSeatsLeft(train)} <span className="text-[10px] text-muted-foreground">mock</span></TableCell>
                <TableCell>
                  <Badge variant={train.isActive ? "default" : "secondary"}>
                    {train.isActive ? "Active" : "Inactive"}
                  </Badge>
                </TableCell>
                <TableCell>
                  <div className="flex justify-end gap-1.5">
                    <Link href={`/dashboard/trains/${train._id}/edit`} className={cn(buttonVariants({ size: "sm", variant: "outline" }))}>
                      Update
                    </Link>
                    <Link href={`/dashboard/trains/${train._id}`} className={cn(buttonVariants({ size: "sm", variant: "ghost" }))}>
                      Details
                    </Link>
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      disabled={busyId === train._id}
                      onClick={() => handleDelete(train)}
                    >
                      {busyId === train._id ? "Working…" : "Deactivate"}
                    </Button>
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  )
}
