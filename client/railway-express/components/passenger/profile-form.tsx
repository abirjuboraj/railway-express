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
import { authClient } from "@/lib/auth-client"

export type ProfileUser = {
  name?: string
  email?: string
  phone?: string
  age?: number
  gender?: string
  idNumber?: string
  role?: string
}

export function ProfileForm({ user }: { user: ProfileUser }) {
  const [name, setName] = useState(user.name ?? "")
  const [phone, setPhone] = useState(user.phone ?? "")
  const [age, setAge] = useState(user.age ? String(user.age) : "")
  const [gender, setGender] = useState(user.gender ?? "")
  const [idNumber, setIdNumber] = useState(user.idNumber ?? "")
  const [message, setMessage] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setMessage(null)
    setError(null)
    setSaving(true)

    const payload = {
      name,
      phone: phone || undefined,
      age: age ? Number(age) : undefined,
      gender: gender || undefined,
      idNumber: idNumber || undefined,
    }

    const result = await authClient.updateUser(payload as never)

    setSaving(false)

    if (result.error) {
      setError("We couldn't save your profile. Try again.")
      return
    }

    setMessage("Profile saved. Your booking form will use these details.")
  }

  return (
    <form onSubmit={handleSubmit} className="max-w-2xl">
      <h1 className="text-3xl font-semibold tracking-tight text-foreground">Update profile</h1>
      <p className="mt-2 text-sm text-muted-foreground">
        These details are stored on your account and can pre-fill future bookings.
      </p>

      <div className="mt-8 border border-border bg-card">
        <div className="border-b border-border px-5 py-4">
          <h2 className="text-sm font-semibold">Personal details</h2>
        </div>

        <div className="grid gap-4 px-5 py-5 sm:grid-cols-2">
          <div className="space-y-1.5">
            <Label htmlFor="profile-name">Full name</Label>
            <Input id="profile-name" value={name} onChange={(event) => setName(event.target.value)} required />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="profile-email">Email address</Label>
            <Input id="profile-email" value={user.email ?? ""} readOnly className="bg-muted" />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="profile-phone">Phone number</Label>
            <Input id="profile-phone" type="tel" value={phone} onChange={(event) => setPhone(event.target.value)} placeholder="01XXXXXXXXX" />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="profile-age">Age</Label>
            <Input id="profile-age" type="number" min={1} max={120} value={age} onChange={(event) => setAge(event.target.value)} />
          </div>
          <div className="space-y-1.5">
            <Label>Gender</Label>
            <Select value={gender} onValueChange={(value) => setGender(value ?? "")}>
              <SelectTrigger><SelectValue placeholder="Select gender" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="Male">Male</SelectItem>
                <SelectItem value="Female">Female</SelectItem>
                <SelectItem value="Other">Other</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="profile-id">ID number</Label>
            <Input id="profile-id" value={idNumber} onChange={(event) => setIdNumber(event.target.value)} placeholder="Optional" />
          </div>
        </div>
      </div>

      <div className="mt-6 border border-border bg-card px-5 py-4 text-sm">
        <p className="text-muted-foreground">Role</p>
        <p className="mt-1 font-medium text-primary">{user.role ?? "Passenger"}</p>
        <p className="mt-2 text-xs text-muted-foreground">Roles are assigned by an administrator, not here.</p>
      </div>

      {error && <p role="alert" className="mt-4 text-xs text-destructive">{error}</p>}
      {message && <p className="mt-4 text-xs text-primary">{message}</p>}

      <Button type="submit" disabled={saving} className="mt-6">
        {saving ? "Saving…" : "Save profile"}
      </Button>
    </form>
  )
}
