"use client"

import { useEffect, useState } from "react"
import { useParams } from "next/navigation"

import { TrainForm } from "@/components/admin/train-form"
import { api, type Train } from "@/lib/api"

export function TrainEdit() {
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

  return <TrainForm mode="edit" train={train} />
}
