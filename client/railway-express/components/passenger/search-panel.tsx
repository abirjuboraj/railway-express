"use client"

import { motion, useReducedMotion } from "framer-motion"
import { ArrowLeftRight, CalendarDays, MapPin, Search, Users } from "lucide-react"
import { useState } from "react"

const fieldClass =
  "flex h-12 items-center gap-2 rounded-md border border-border bg-card px-3 text-sm text-foreground outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/20"

const labelClass = "mb-1.5 block text-xs font-medium text-muted-foreground"

export function SearchPanel() {
  const [from, setFrom] = useState("")
  const [to, setTo] = useState("")
  const [date, setDate] = useState("")
  const [passengers, setPassengers] = useState(1)
  const reduceMotion = useReducedMotion()

  const swap = () => {
    setFrom(to)
    setTo(from)
  }

  return (
    <motion.form
      id="search"
      initial={{ opacity: 0, y: reduceMotion ? 0 : 24 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: reduceMotion ? 0 : 0.7, delay: reduceMotion ? 0 : 0.35, ease: [0.22, 1, 0.36, 1] }}
      onSubmit={(event) => event.preventDefault()}
      className="grid gap-3 rounded-lg border border-white/15 bg-card/95 p-4 shadow-2xl backdrop-blur sm:grid-cols-2 lg:grid-cols-[1fr_auto_1fr_1fr_0.7fr_auto] lg:items-end"
    >
      <div>
        <label className={labelClass} htmlFor="from-station">
          From station
        </label>
        <div className={fieldClass}>
          <MapPin className="size-4 shrink-0 text-primary" />
          <input
            id="from-station"
            value={from}
            onChange={(event) => setFrom(event.target.value)}
            placeholder="Where from?"
            className="min-w-0 flex-1 bg-transparent placeholder:text-muted-foreground/70"
          />
        </div>
      </div>

      <motion.button
        type="button"
        onClick={swap}
        aria-label="Swap origin and destination"
        whileHover={reduceMotion ? undefined : { rotate: 180 }}
        whileTap={reduceMotion ? undefined : { scale: 0.92 }}
        transition={{ duration: reduceMotion ? 0 : 0.3 }}
        className="-my-5 grid size-10 place-items-center justify-self-center rounded-md border border-border bg-card text-primary hover:bg-muted sm:my-0 lg:my-0"
      >
        <ArrowLeftRight className="size-4" />
      </motion.button>

      <div>
        <label className={labelClass} htmlFor="to-station">
          To station
        </label>
        <div className={fieldClass}>
          <MapPin className="size-4 shrink-0 text-amber" />
          <input
            id="to-station"
            value={to}
            onChange={(event) => setTo(event.target.value)}
            placeholder="Where to?"
            className="min-w-0 flex-1 bg-transparent placeholder:text-muted-foreground/70"
          />
        </div>
      </div>

      <div>
        <label className={labelClass} htmlFor="journey-date">
          Journey date
        </label>
        <div className={fieldClass}>
          <CalendarDays className="size-4 shrink-0 text-primary" />
          <input
            id="journey-date"
            type="date"
            value={date}
            onChange={(event) => setDate(event.target.value)}
            className="min-w-0 flex-1 bg-transparent"
          />
        </div>
      </div>

      <div>
        <label className={labelClass} htmlFor="passengers">
          Passengers
        </label>
        <div className={fieldClass}>
          <Users className="size-4 shrink-0 text-primary" />
          <input
            id="passengers"
            type="number"
            min={1}
            value={passengers}
            onChange={(event) => setPassengers(Math.max(1, Number(event.target.value) || 1))}
            className="min-w-0 flex-1 bg-transparent tabular-nums"
          />
        </div>
      </div>

      <motion.button
        type="submit"
        whileHover={reduceMotion ? undefined : { y: -2 }}
        whileTap={reduceMotion ? undefined : { scale: 0.97 }}
        title="Search will be connected to the API in a later task"
        className="inline-flex h-12 items-center justify-center gap-2 rounded-md bg-primary px-5 text-sm font-medium text-primary-foreground hover:bg-primary/90 sm:col-span-2 lg:col-span-1"
      >
        <Search className="size-4" />
        Search Trains
      </motion.button>
    </motion.form>
  )
}
