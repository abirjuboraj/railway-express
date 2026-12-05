"use client"

import { motion, useReducedMotion } from "framer-motion"
import { ArrowLeftRight, Search } from "lucide-react"
import { useRouter } from "next/navigation"
import { useState } from "react"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"

export type SearchValues = {
  from?: string
  to?: string
  date?: string
  passengers?: number
}

export function SearchPanel({ initialValues }: { initialValues?: SearchValues }) {
  const [from, setFrom] = useState(initialValues?.from ?? "")
  const [to, setTo] = useState(initialValues?.to ?? "")
  const [date, setDate] = useState(initialValues?.date ?? "")
  const [passengers, setPassengers] = useState(initialValues?.passengers ?? 1)
  const router = useRouter()
  const reduceMotion = useReducedMotion()

  const swap = () => {
    setFrom(to)
    setTo(from)
  }

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const params = new URLSearchParams()
    if (from.trim()) params.set("from", from.trim())
    if (to.trim()) params.set("to", to.trim())
    if (date) params.set("date", date)
    params.set("passengers", String(passengers))
    router.push(`/search?${params.toString()}`)
  }

  return (
    <motion.form
      id="search"
      initial={{ opacity: 0, y: reduceMotion ? 0 : 24 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: reduceMotion ? 0 : 0.7, delay: reduceMotion ? 0 : 0.2, ease: [0.22, 1, 0.36, 1] }}
      onSubmit={handleSubmit}
      className="grid gap-3 rounded-lg border border-white/15 bg-card/95 p-4 shadow-2xl backdrop-blur sm:grid-cols-2 lg:grid-cols-[1fr_auto_1fr_1fr_0.7fr_auto] lg:items-end"
    >
      <div className="space-y-1.5">
        <Label htmlFor="from-station">From station</Label>
        <Input
          id="from-station"
          value={from}
          onChange={(event) => setFrom(event.target.value)}
          placeholder="Where from?"
          required
        />
      </div>

      <motion.div
        whileHover={reduceMotion ? undefined : { rotate: 180 }}
        whileTap={reduceMotion ? undefined : { scale: 0.92 }}
        transition={{ duration: reduceMotion ? 0 : 0.3 }}
        className="justify-self-center"
      >
        <Button type="button" variant="outline" size="icon" onClick={swap} aria-label="Swap origin and destination">
          <ArrowLeftRight className="size-4" />
        </Button>
      </motion.div>

      <div className="space-y-1.5">
        <Label htmlFor="to-station">To station</Label>
        <Input
          id="to-station"
          value={to}
          onChange={(event) => setTo(event.target.value)}
          placeholder="Where to?"
          required
        />
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="journey-date">Journey date</Label>
        <Input id="journey-date" type="date" value={date} onChange={(event) => setDate(event.target.value)} required />
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="passengers">Passengers</Label>
        <Input
          id="passengers"
          type="number"
          min={1}
          value={passengers}
          onChange={(event) => setPassengers(Math.max(1, Number(event.target.value) || 1))}
          className="tabular-nums"
        />
      </div>

      <motion.div
        whileHover={reduceMotion ? undefined : { y: -2 }}
        whileTap={reduceMotion ? undefined : { scale: 0.97 }}
        className="sm:col-span-2 lg:col-span-1"
      >
        <Button type="submit" className="h-12 w-full gap-2">
          <Search className="size-4" />
          Search Trains
        </Button>
      </motion.div>
    </motion.form>
  )
}
