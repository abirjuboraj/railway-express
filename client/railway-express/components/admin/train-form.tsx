"use client"

import { useState } from "react"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { api, type CreateTrainInput, type Train, type TrainType } from "@/lib/api"

const emptyForm: CreateTrainInput = {
  trainNumber: "",
  name: "",
  type: "Express",
  origin: "",
  destination: "",
  departureTime: "",
  arrivalTime: "",
  fareBDT: 0,
}

function toInput(train?: Train): CreateTrainInput {
  if (!train) return emptyForm
  return {
    trainNumber: train.trainNumber,
    name: train.name,
    type: train.type,
    origin: train.origin,
    destination: train.destination,
    departureTime: train.departureTime,
    arrivalTime: train.arrivalTime,
    fareBDT: train.fareBDT,
  }
}

export function TrainForm({ mode = "create", train }: { mode?: "create" | "edit"; train?: Train }) {
  const [form, setForm] = useState<CreateTrainInput>(() => toInput(train))
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)

  function update<K extends keyof CreateTrainInput>(field: K, value: CreateTrainInput[K]) {
    setForm((current) => ({ ...current, [field]: value }))
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError(null)
    setSuccess(null)
    setSaving(true)

    try {
      if (mode === "edit" && train?._id) {
        const result = await api.trains.update(train._id, form)
        setSuccess(`${result.data.trainNumber} updated.`)
      } else {
        const result = await api.trains.create(form)
        setSuccess(`${result.data.trainNumber} saved.`)
        setForm(emptyForm)
      }
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "We couldn't save that train.")
    } finally {
      setSaving(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="border border-border bg-card p-5">
      <h2 className="text-sm font-semibold text-foreground">
        {mode === "edit" ? "Update train" : "Add a train"}
      </h2>
      <p className="mt-1 text-xs text-muted-foreground">Train data is entered manually by staff.</p>

      <div className="mt-6 grid gap-4 sm:grid-cols-2">
        <div className="space-y-1.5">
          <Label htmlFor="trainNumber">Train number</Label>
          <Input id="trainNumber" value={form.trainNumber} onChange={(e) => update("trainNumber", e.target.value)} required />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="name">Train name</Label>
          <Input id="name" value={form.name} onChange={(e) => update("name", e.target.value)} required />
        </div>
        <div className="space-y-1.5">
          <Label>Type</Label>
          <Select value={form.type} onValueChange={(value) => update("type", value as TrainType)}>
            <SelectTrigger><SelectValue placeholder="Select type" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="Express">Express</SelectItem>
              <SelectItem value="Local">Local</SelectItem>
              <SelectItem value="Other">Other</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="fareBDT">Fare (BDT)</Label>
          <Input id="fareBDT" type="number" min={1} value={form.fareBDT || ""} onChange={(e) => update("fareBDT", Number(e.target.value))} required />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="origin">Origin</Label>
          <Input id="origin" value={form.origin} onChange={(e) => update("origin", e.target.value)} required />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="destination">Destination</Label>
          <Input id="destination" value={form.destination} onChange={(e) => update("destination", e.target.value)} required />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="departureTime">Departure</Label>
          <Input id="departureTime" type="time" value={form.departureTime} onChange={(e) => update("departureTime", e.target.value)} required />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="arrivalTime">Arrival</Label>
          <Input id="arrivalTime" type="time" value={form.arrivalTime} onChange={(e) => update("arrivalTime", e.target.value)} required />
        </div>
      </div>

      {error && <p role="alert" className="mt-4 text-xs text-destructive">{error}</p>}
      {success && <p className="mt-4 text-xs text-primary">{success}</p>}

      <Button type="submit" disabled={saving} className="mt-6 w-full">
        {saving ? "Saving…" : mode === "edit" ? "Save changes" : "Save train"}
      </Button>
    </form>
  )
}
