"use client"

import { useMemo, useState } from "react"
import { ScrollText, Search } from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"

const entries = [
  { time: "04 Dec · 09:41", actor: "Md. Abir Hossen", role: "Admin", action: "ROLE_CHANGED", target: "user · Mst. Zeynab", detail: "Passenger → Operator" },
  { time: "04 Dec · 09:18", actor: "Md. Abir Hossen", role: "Admin", action: "TRAIN_CREATED", target: "train · EX-101", detail: "New catalog entry" },
  { time: "03 Dec · 22:07", actor: "System", role: "System", action: "HOLD_EXPIRED", target: "booking · b810", detail: "Seats released after 10 minutes" },
  { time: "03 Dec · 21:55", actor: "Mst. Zeynab", role: "Passenger", action: "BOOKING_CONFIRMED", target: "booking · K7M2QP", detail: "Sandbox payment verified" },
]

export function AuditLogTable() {
  const [query, setQuery] = useState("")

  const filtered = useMemo(() => {
    const text = query.trim().toLowerCase()
    if (!text) return entries
    return entries.filter((entry) =>
      [entry.actor, entry.role, entry.action, entry.target, entry.detail].join(" ").toLowerCase().includes(text)
    )
  }, [query])

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="flex flex-wrap items-center gap-6">
          <div>
            <p className="text-xs text-muted-foreground">Entries</p>
            <p className="mt-1 text-2xl font-semibold tracking-tight tabular-nums">{entries.length}</p>
          </div>
          <div>
            <p className="text-xs text-muted-foreground">Showing</p>
            <p className="mt-1 text-2xl font-semibold tracking-tight tabular-nums text-primary">{filtered.length}</p>
          </div>
        </div>
        <Badge variant="secondary">Sample data</Badge>
      </div>

      <div className="relative max-w-sm">
        <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Search actor, action or target"
          className="pl-9"
          aria-label="Search audit log"
        />
      </div>

      <div className="overflow-hidden border border-border bg-card shadow-[0_1px_2px_rgba(30,42,38,0.04)]">
        <Table>
          <TableHeader className="bg-muted/60">
            <TableRow className="hover:bg-transparent">
              <TableHead className="sticky top-0">Time</TableHead>
              <TableHead className="sticky top-0">Actor</TableHead>
              <TableHead className="sticky top-0">Role</TableHead>
              <TableHead className="sticky top-0">Action</TableHead>
              <TableHead className="sticky top-0">Target</TableHead>
              <TableHead className="sticky top-0">Details</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filtered.length === 0 && (
              <TableRow>
                <TableCell colSpan={6}>
                  <div className="flex flex-col items-center justify-center gap-2 py-12 text-center">
                    <ScrollText className="size-6 text-muted-foreground" />
                    <p className="text-sm font-medium">No entries found</p>
                    <p className="text-xs text-muted-foreground">Try a different search.</p>
                  </div>
                </TableCell>
              </TableRow>
            )}
            {filtered.map((entry) => (
              <TableRow key={`${entry.time}-${entry.action}`} className="transition-colors hover:bg-muted/40">
                <TableCell className="tabular-nums text-muted-foreground">{entry.time}</TableCell>
                <TableCell className="font-medium">{entry.actor}</TableCell>
                <TableCell>
                  <Badge variant="outline">{entry.role}</Badge>
                </TableCell>
                <TableCell>
                  <Badge variant="secondary" className="font-mono text-[10px]">{entry.action}</Badge>
                </TableCell>
                <TableCell>{entry.target}</TableCell>
                <TableCell className="text-muted-foreground">{entry.detail}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  )
}
