"use client"

import { useRouter } from "next/navigation"
import { useEffect } from "react"

import { authClient } from "@/lib/auth-client"

export function SessionGate({ children }: { children: React.ReactNode }) {
  const { data: session, isPending } = authClient.useSession()
  const router = useRouter()

  useEffect(() => {
    if (!isPending && !session) router.replace("/signin")
  }, [isPending, session, router])

  if (isPending) {
    return (
      <div className="grid min-h-svh place-items-center bg-background text-sm text-muted-foreground">
        Checking your session…
      </div>
    )
  }

  if (!session) return null

  return <>{children}</>
}
