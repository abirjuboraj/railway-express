"use client"

import { useRouter } from "next/navigation"
import { useState } from "react"
import { ArrowRight, CalendarDays, Minus, Plus, TrainFront } from "lucide-react"

import { Badge } from "@/components/ui/badge"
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
import type { ProfileUser } from "@/components/passenger/profile-form"
import { api, type Booking, type Train } from "@/lib/api"

type Gender = "Male" | "Female" | "Other"
type Traveller = { fullName: string; age: string; gender: Gender; idNumber: string }

const newTraveller = (): Traveller => ({ fullName: "", age: "", gender: "Male", idNumber: "" })

export function BookingForm({
  train,
  user,
  from,
  to,
  date,
  initialPassengers,
  backHref,
}: {
  train: Train
  user: ProfileUser
  from: string
  to: string
  date: string
  initialPassengers: number
  backHref: string
}) {
  const [passengers, setPassengers] = useState(initialPassengers)
  const [travellers, setTravellers] = useState<Traveller[]>(() => {
    const list = Array.from({ length: initialPassengers }, newTraveller)
    if (list[0]) {
      list[0] = {
        fullName: user.name ?? "",
        age: user.age ? String(user.age) : "",
        gender: (user.gender as Gender) || "Male",
        idNumber: user.idNumber ?? "",
      }
    }
    return list
  })
  const [contact, setContact] = useState({ email: user.email ?? "", phone: user.phone ?? "" })
  const [notice, setNotice] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)
  const [savedBooking, setSavedBooking] = useState<Booking | null>(null)

  const router = useRouter()
  const total = train.fareBDT * passengers

  function changePassengerCount(next: number) {
    const count = Math.max(1, next)
    setPassengers(count)
    setTravellers((current) => {
      if (count > current.length) {
        return [...current, ...Array.from({ length: count - current.length }, newTraveller)]
      }
      return current.slice(0, count)
    })
    setNotice(null)
  }

  function updateTraveller(index: number, field: keyof Traveller, value: string) {
    setTravellers((current) => current.map((item, i) => (i === index ? { ...item, [field]: value } : item)))
    setNotice(null)
  }

  async function handleContinue() {
    if (!train._id) {
      setError("This train cannot be booked.")
      return
    }
    if (travellers.some((item) => !item.fullName.trim() || !item.age)) {
      setError("Enter a name and age for every traveller.")
      return
    }
    if (!contact.email.trim() || !contact.phone.trim()) {
      setError("Add a contact email and phone number.")
      return
    }

    setError(null)
    setNotice(null)
    setSaving(true)

    try {
      const result = await api.bookings.create({
        trainId: String(train._id),
        quantity: passengers,
        travellers: travellers.map((item) => ({
          fullName: item.fullName.trim(),
          age: Number(item.age),
          gender: item.gender,
          idNumber: item.idNumber.trim() || undefined,
        })),
        contactEmail: contact.email.trim(),
        contactPhone: contact.phone.trim(),
      })
      setSavedBooking(result.data)
      setNotice("Booking saved as HELD. Redirecting to payment review…")
      router.push(`/payment?bookingId=${encodeURIComponent(String(result.data._id))}`)
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "We couldn't save this booking.")
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="mt-6 grid gap-6 lg:grid-cols-[1.5fr_0.8fr]">
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-semibold tracking-tight text-foreground">{train.name}</h1>
          <p className="mt-2 text-sm text-muted-foreground">Train #{train.trainNumber} · {date || "Date not set"}</p>
        </div>

        <div className="border border-border bg-card px-5 py-5">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <p className="text-xs text-muted-foreground">DHK</p>
              <p className="text-2xl font-semibold tabular-nums">{train.departureTime}</p>
              <p className="text-xs text-muted-foreground">{train.origin}</p>
            </div>
            <div className="flex min-w-24 flex-1 items-center gap-2">
              <span className="size-2 rounded-full bg-primary" />
              <span className="h-px flex-1 bg-border" />
              <TrainFront className="size-4 text-primary" />
              <span className="h-px flex-1 bg-border" />
              <span className="size-2 rounded-full bg-amber" />
            </div>
            <div className="text-right">
              <p className="text-xs text-muted-foreground">CXB</p>
              <p className="text-2xl font-semibold tabular-nums">{train.arrivalTime}</p>
              <p className="text-xs text-muted-foreground">{train.destination}</p>
            </div>
          </div>
          <p className="mt-4 text-xs text-muted-foreground">
            {train.origin} to {train.destination} · {from || train.origin} → {to || train.destination}
          </p>
        </div>

        <section className="border border-border bg-card px-5 py-5">
          <h2 className="text-sm font-semibold">Choose tickets</h2>
          <p className="mt-2 text-xs leading-5 text-muted-foreground">
            One fare and a seat count only. There are no seat classes or seat numbers.
          </p>
          <div className="mt-5 flex flex-wrap items-center gap-4">
            <span className="text-sm font-medium">Passengers</span>
            <div className="flex items-center gap-2">
              <Button type="button" size="icon" variant="outline" onClick={() => changePassengerCount(passengers - 1)} aria-label="Remove passenger">
                <Minus className="size-4" />
              </Button>
              <span className="w-8 text-center text-sm font-semibold tabular-nums">{passengers}</span>
              <Button type="button" size="icon" variant="outline" onClick={() => changePassengerCount(passengers + 1)} aria-label="Add passenger">
                <Plus className="size-4" />
              </Button>
            </div>
            <Badge variant="secondary">{train.fareBDT} BDT per ticket</Badge>
          </div>
        </section>

        <section className="border border-border bg-card px-5 py-5">
          <h2 className="text-sm font-semibold">Traveller details</h2>
          <p className="mt-2 text-xs leading-5 text-muted-foreground">
            Your saved details fill traveller 1. Add details for the others below.
          </p>

          {travellers.map((traveller, index) => (
            <div key={index} className="mt-5 border-t border-border pt-5">
              <p className="text-sm font-medium">{index === 0 ? "Traveller 1 — you" : `Traveller ${index + 1}`}</p>
              <div className="mt-3 grid gap-3 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <Label htmlFor={`traveller-name-${index}`}>Full name</Label>
                  <Input id={`traveller-name-${index}`} value={traveller.fullName} onChange={(event) => updateTraveller(index, "fullName", event.target.value)} required />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor={`traveller-age-${index}`}>Age</Label>
                  <Input id={`traveller-age-${index}`} type="number" min={1} max={120} value={traveller.age} onChange={(event) => updateTraveller(index, "age", event.target.value)} required />
                </div>
                <div className="space-y-1.5">
                  <Label>Gender</Label>
                  <Select value={traveller.gender} onValueChange={(value) => updateTraveller(index, "gender", value ?? "Male")}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Male">Male</SelectItem>
                      <SelectItem value="Female">Female</SelectItem>
                      <SelectItem value="Other">Other</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor={`traveller-id-${index}`}>ID number (optional)</Label>
                  <Input id={`traveller-id-${index}`} value={traveller.idNumber} onChange={(event) => updateTraveller(index, "idNumber", event.target.value)} placeholder="Optional" />
                </div>
              </div>
            </div>
          ))}
        </section>

        <section className="border border-border bg-card px-5 py-5">
          <h2 className="text-sm font-semibold">Contact information</h2>
          <p className="mt-2 text-xs leading-5 text-muted-foreground">
            Prefilled from your profile where available. No real email or SMS is sent.
          </p>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="contact-email">Email address</Label>
              <Input id="contact-email" type="email" value={contact.email} onChange={(event) => setContact((current) => ({ ...current, email: event.target.value }))} required />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="contact-phone">Phone number</Label>
              <Input id="contact-phone" type="tel" value={contact.phone} onChange={(event) => setContact((current) => ({ ...current, phone: event.target.value }))} placeholder="01XXXXXXXXX" required />
            </div>
          </div>
        </section>

        <section className="border border-border bg-card px-5 py-5">
          <h2 className="text-sm font-semibold">Journey date</h2>
          <p className="mt-3 inline-flex items-center gap-2 text-sm text-muted-foreground">
            <CalendarDays className="size-4 text-primary" />
            {date || "No date selected"}
          </p>
        </section>
      </div>

      <aside className="h-fit border border-border bg-card px-5 py-5">
        <h2 className="text-sm font-semibold">Your booking</h2>
        <div className="mt-4 space-y-3 text-sm">
          <div className="flex items-center justify-between">
            <span className="text-muted-foreground">Passengers</span>
            <span className="font-medium tabular-nums">{passengers}</span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-muted-foreground">Fare</span>
            <span className="font-medium tabular-nums">{train.fareBDT} BDT</span>
          </div>
          <div className="flex items-center justify-between border-t border-border pt-3">
            <span className="font-medium">Total</span>
            <span className="text-lg font-semibold tabular-nums">{total} BDT</span>
          </div>
        </div>

        <Button type="button" onClick={handleContinue} disabled={saving} className="mt-6 w-full gap-2">
          {saving ? "Saving booking…" : "Book now"}
          {!saving && <ArrowRight className="size-4" />}
        </Button>

        {error && <p role="alert" className="mt-4 text-xs text-destructive">{error}</p>}
        {notice && <p className="mt-4 text-xs text-primary">{notice}</p>}

        {savedBooking && (
          <div className="mt-4 border-t border-border pt-4 text-[11px] text-muted-foreground">
            <p>Booking ID: <span className="font-mono text-foreground">{String(savedBooking._id)}</span></p>
            <p>Status: <span className="font-medium text-primary">{savedBooking.status}</span></p>
            <p>Held until payment is validated</p>
          </div>
        )}

        <p className="mt-4 text-[11px] leading-5 text-muted-foreground">
          Your booking stays HELD until SSLCOMMERZ validation succeeds, then it becomes CONFIRMED.
        </p>
        <a href={backHref} className="mt-4 inline-block text-xs font-medium text-primary hover:underline">
          Back to results
        </a>
      </aside>
    </div>
  )
}
