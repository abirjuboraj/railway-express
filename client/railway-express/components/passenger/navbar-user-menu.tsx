"use client"

import { AnimatePresence, motion, useReducedMotion } from "framer-motion"
import { ChevronDown, LayoutDashboard, LogOut, UserRound } from "lucide-react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { useEffect, useRef, useState } from "react"

import { authClient } from "@/lib/auth-client"
import { cn } from "@/lib/utils"

export function NavbarUserMenu({ solid }: { solid: boolean }) {
  const { data: session } = authClient.useSession()
  const [open, setOpen] = useState(false)
  const containerRef = useRef<HTMLDivElement>(null)
  const router = useRouter()
  const reduceMotion = useReducedMotion()

  useEffect(() => {
    function onPointerDown(event: PointerEvent) {
      if (!containerRef.current?.contains(event.target as Node)) setOpen(false)
    }
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") setOpen(false)
    }
    document.addEventListener("pointerdown", onPointerDown)
    document.addEventListener("keydown", onKeyDown)
    return () => {
      document.removeEventListener("pointerdown", onPointerDown)
      document.removeEventListener("keydown", onKeyDown)
    }
  }, [])

  if (!session?.user) return null

  const user = session.user
  const displayName = user.name ?? user.email ?? "Passenger"
  const initial = displayName.charAt(0).toUpperCase()
  const role = (user as { role?: string }).role ?? "Passenger"

  async function handleSignOut() {
    await authClient.signOut()
    setOpen(false)
    router.push("/")
    router.refresh()
  }

  const menuItemClass =
    "flex w-full items-center gap-2.5 rounded-md px-3 py-2 text-left text-sm text-foreground hover:bg-muted"

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={() => setOpen((value) => !value)}
        className="flex items-center gap-2 rounded-md px-1 py-1 outline-none focus-visible:ring-2 focus-visible:ring-primary"
      >
        <span className="grid size-8 place-items-center rounded-full bg-primary text-xs font-semibold text-primary-foreground">
          {initial}
        </span>
        <span className="leading-tight">
          <span className={cn("block max-w-28 truncate text-sm font-medium", solid ? "text-foreground" : "text-white/90")}>
            {displayName}
          </span>
          <span className={cn("block text-[11px]", solid ? "text-muted-foreground" : "text-white/60")}>{role}</span>
        </span>
        <ChevronDown
          className={cn("size-3.5 transition-transform", open && "rotate-180", solid ? "text-muted-foreground" : "text-white/70")}
        />
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            role="menu"
            initial={{ opacity: 0, y: reduceMotion ? 0 : -6, scale: reduceMotion ? 1 : 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: reduceMotion ? 0 : -6, scale: reduceMotion ? 1 : 0.98 }}
            transition={{ duration: reduceMotion ? 0 : 0.18, ease: [0.22, 1, 0.36, 1] }}
            className="absolute right-0 top-full z-50 mt-2 w-56 border border-border bg-card p-1.5 shadow-xl"
          >
            <div className="border-b border-border px-3 py-2.5">
              <p className="truncate text-sm font-medium text-foreground">{displayName}</p>
              <p className="truncate text-[11px] text-muted-foreground">{user.email}</p>
            </div>
            <div className="py-1.5">
              <Link href="/dashboard" role="menuitem" onClick={() => setOpen(false)} className={menuItemClass}>
                <LayoutDashboard className="size-4 text-primary" />
                Dashboard
              </Link>
              <Link href="/dashboard/profile" role="menuitem" onClick={() => setOpen(false)} className={menuItemClass}>
                <UserRound className="size-4 text-primary" />
                Update profile
              </Link>
            </div>
            <div className="border-t border-border pt-1.5">
              <button type="button" role="menuitem" onClick={handleSignOut} className={menuItemClass}>
                <LogOut className="size-4 text-primary" />
                Sign out
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
