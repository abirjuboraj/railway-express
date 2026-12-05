"use client"

import { motion, useReducedMotion } from "framer-motion"
import { ArrowRight, Lock, Mail } from "lucide-react"
import Link from "next/link"
import { useRouter, useSearchParams } from "next/navigation"
import { useState } from "react"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { authClient } from "@/lib/auth-client"

export function SigninForm() {
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [error, setError] = useState<string | null>(null)
  const [pending, setPending] = useState(false)
  const router = useRouter()
  const params = useSearchParams()
  const reduceMotion = useReducedMotion()
  const callbackURL = params.get("callbackURL") || "/"

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError(null)
    setPending(true)

    const result = await authClient.signIn.email({
      email,
      password,
      callbackURL,
    })

    setPending(false)

    if (result.error) {
      setError("We couldn't sign you in. Check your email and password.")
      return
    }

    router.push(callbackURL)
    router.refresh()
  }

  return (
    <motion.form
      initial={{ opacity: 0, y: reduceMotion ? 0 : 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: reduceMotion ? 0 : 0.5, ease: [0.22, 1, 0.36, 1] }}
      onSubmit={onSubmit}
      className="w-full max-w-md"
    >
      <div>
        <p className="text-xs font-semibold tracking-[0.18em] text-primary">WELCOME BACK</p>
        <h1 className="mt-3 text-3xl font-semibold tracking-tight text-foreground">Sign in to Railway Express</h1>
        <p className="mt-3 text-sm leading-6 text-muted-foreground">
          Continue where you left off and find your bookings and PNR.
        </p>
      </div>

      <div className="mt-8 space-y-4">
        <div className="space-y-1.5">
          <Label htmlFor="email">Email address</Label>
          <div className="relative">
            <Mail className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-primary" />
            <Input
              id="email"
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              autoComplete="email"
              placeholder="you@example.com"
              className="pl-9"
              required
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="password">Password</Label>
          <div className="relative">
            <Lock className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-primary" />
            <Input
              id="password"
              type="password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              autoComplete="current-password"
              placeholder="Your password"
              className="pl-9"
              required
            />
          </div>
        </div>
      </div>

      {error && (
        <p role="alert" className="mt-4 rounded-md bg-destructive/10 px-3 py-2 text-xs text-destructive">
          {error}
        </p>
      )}

      <Button type="submit" disabled={pending} className="mt-7 w-full gap-2">
        {pending ? "Signing in…" : "Sign in"}
        {!pending && <ArrowRight className="size-4" />}
      </Button>

      <p className="mt-6 text-xs text-muted-foreground">
        New here?{" "}
        <Link href="/signup" className="font-medium text-primary hover:underline">
          Create an account
        </Link>
      </p>
    </motion.form>
  )
}
