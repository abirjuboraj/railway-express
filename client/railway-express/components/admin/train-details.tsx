"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { useParams } from "next/navigation"

import { Badge } from "@/components/ui/badge"
import { buttonVariants } from "@/components/ui/button"
import { api, type Train } from "@/lib/api"
import { cn } from "@/lib/utils"

export function TrainDetails() {
  const params = useParams<{ id: string }>()
  const [train, setTrain] = useState<Train | null>(null)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    api.trains
      .get(params.id)
      .then((result) => setTrain(result.data))
      .catch(() => setError("We couldn't load this train."))
  }, [params.id])

  if (error) return <p role="alert" className="text-sm text-destructive">{error}</p>
  if (!train) return <p className="text-sm text-muted-foreground">Loading train…</p>

  const fields = [
    ["Train number", train.trainNumber],
    ["Name", train.name],
    ["Type", train.type],
    ["Origin", train.origin],
    ["Destination", train.destination],
    ["Departure", train.departureTime],
    ["Arrival", train.arrivalTime],
    ["Fare", `${train.fareBDT} BDT`],
  ]

  return (
    <div className="max-w-2xl">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-3xl font-semibold tracking-tight text-foreground">{train.name}</h1>
          <p className="mt-2 text-sm text-muted-foreground">Train details from the catalog.</p>
        </div>
        <Link href={`/dashboard/trains/${train._id}/edit`} className={cn(buttonVariants({ size: "sm", variant: "outline" }))}>
          Update train
        </Link>
      </div>

      <div className="mt-8 border border-border bg-card">
        <div className="flex items-center justify-between border-b border-border px-5 py-4">
          <h2 className="text-sm font-semibold">Information</h2>
          <Badge variant={train.isActive ? "default" : "secondary"}>
            {train.isActive ? "Active" : "Inactive"}
          </Badge>
        </div>
        <dl className="divide-y divide-border text-sm">
          {fields.map(([label, value]) => (
            <div key={label} className="flex items-center justify-between gap-4 px-5 py-4">
              <dt className="text-muted-foreground">{label}</dt>
              <dd className="font-medium text-foreground">{value}</dd>
            </div>
          ))}
        </dl>
      </div>
    </div>
  )
}
