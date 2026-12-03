"use client"

import { motion, useReducedMotion } from "framer-motion"
import { ArrowRight, Lock, Mail } from "lucide-react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { useState } from "react"

import { authClient } from "@/lib/auth-client"

const fieldClass =
  "flex h-11 items-center gap-2 rounded-md border border-border bg-card px-3 text-sm outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/20"

const labelClass = "mb-1.5 block text-xs font-medium text-foreground"

export function SigninForm() {
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [error, setError] = useState<string | null>(null)
  const [pending, setPending] = useState(false)
  const router = useRouter()
  const reduceMotion = useReducedMotion()

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError(null)
    setPending(true)

    const result = await authClient.signIn.email({
      email,
      password,
      callbackURL: "/",
    })

    setPending(false)

    if (result.error) {
      setError("We couldn't sign you in. Check your email and password.")
      return
    }

    router.push("/")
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
        <div>
          <label className={labelClass} htmlFor="email">
            Email address
          </label>
          <div className={fieldClass}>
            <Mail className="size-4 shrink-0 text-primary" />
            <input
              id="email"
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              required
              autoComplete="email"
              placeholder="you@example.com"
              className="min-w-0 flex-1 bg-transparent placeholder:text-muted-foreground/70"
            />
          </div>
        </div>

        <div>
          <label className={labelClass} htmlFor="password">
            Password
          </label>
          <div className={fieldClass}>
            <Lock className="size-4 shrink-0 text-primary" />
            <input
              id="password"
              type="password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              required
              autoComplete="current-password"
              placeholder="Your password"
              className="min-w-0 flex-1 bg-transparent placeholder:text-muted-foreground/70"
            />
          </div>
        </div>
      </div>

      {error && (
        <p role="alert" className="mt-4 rounded-md bg-destructive/10 px-3 py-2 text-xs text-destructive">
          {error}
        </p>
      )}

      <motion.button
        type="submit"
        disabled={pending}
        whileHover={reduceMotion ? undefined : { y: -1 }}
        whileTap={reduceMotion ? undefined : { scale: 0.99 }}
        className="mt-7 inline-flex h-11 w-full items-center justify-center gap-2 rounded-md bg-primary font-medium text-primary-foreground transition hover:bg-board disabled:opacity-60"
      >
        {pending ? "Signing in…" : "Sign in"}
        {!pending && <ArrowRight className="size-4" />}
      </motion.button>

      <p className="mt-6 text-xs text-muted-foreground">
        New here?{" "}
        <Link href="/signup" className="font-medium text-primary hover:underline">
          Create an account
        </Link>
      </p>

      <p className="mt-4 text-[11px] leading-5 text-muted-foreground">
        Password reset is simulated in this demo. No real email is sent.
      </p>
    </motion.form>
  )
}
