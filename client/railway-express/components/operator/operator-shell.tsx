"use client"

import { motion, useReducedMotion } from "framer-motion"
import {
  ArrowUpRight,
  CalendarDays,
  LayoutDashboard,
  LogOut,
  Search,
  Ticket,
  TrainFront,
  UserRound,
} from "lucide-react"
import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"

import { authClient } from "@/lib/auth-client"
import { cn } from "@/lib/utils"

const groups = [
  {
    label: "Operations",
    links: [
      { label: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
      { label: "My trains", href: "/dashboard/trains", icon: TrainFront },
      { label: "My trips", href: "/dashboard/trips", icon: CalendarDays },
    ],
  },
  {
    label: "Your travel",
    links: [
      { label: "My bookings", href: "/dashboard", icon: Ticket },
      { label: "Profile", href: "/dashboard/profile", icon: UserRound },
      { label: "Search trains", href: "/", icon: Search },
    ],
  },
]

export function OperatorShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname()
  const router = useRouter()
  const reduceMotion = useReducedMotion()
  const { data: session } = authClient.useSession()
  const name = session?.user?.name ?? session?.user?.email ?? "Operator"

  async function handleSignOut() {
    await authClient.signOut()
    router.push("/")
    router.refresh()
  }

  return (
    <div className="min-h-svh bg-background">
      <motion.aside
        initial={{ x: reduceMotion ? 0 : -16, opacity: 0 }}
        animate={{ x: 0, opacity: 1 }}
        transition={{ duration: reduceMotion ? 0 : 0.5, ease: [0.22, 1, 0.36, 1] }}
        className="fixed inset-y-0 left-0 z-40 hidden w-64 flex-col justify-between bg-board px-5 py-7 text-board-foreground lg:flex"
      >
        <div>
          <Link href="/" className="inline-flex items-center gap-2.5" aria-label="Railway Express home">
            <span className="grid size-8 place-items-center rounded-md bg-amber text-board">
              <TrainFront className="size-4" strokeWidth={2.2} />
            </span>
            <span className="text-sm font-semibold tracking-tight">Railway Express</span>
          </Link>

          {groups.map((group) => (
            <div key={group.label} className="mt-8">
              <p className="px-3 text-[10px] font-medium tracking-[0.18em] text-board-foreground/45">{group.label}</p>
              <nav aria-label={group.label} className="mt-2 space-y-1">
                {group.links.map((link) => {
                  const Icon = link.icon
                  const active = pathname === link.href
                  return (
                    <Link
                      key={link.label}
                      href={link.href}
                      className={cn(
                        "flex items-center gap-3 rounded-md px-3 py-2.5 text-sm transition",
                        active ? "bg-primary text-primary-foreground" : "text-board-foreground/75 hover:bg-white/10"
                      )}
                    >
                      <Icon className="size-4" />
                      {link.label}
                    </Link>
                  )
                })}
              </nav>
            </div>
          ))}
        </div>

        <div className="border-t border-white/15 pt-5">
          <p className="text-[11px] text-board-foreground/50">Operator workspace</p>
          <p className="mt-1 text-[11px] text-board-foreground/50">Sample data for design review.</p>
        </div>
      </motion.aside>

      <div className="lg:pl-64">
        <header className="sticky top-0 z-30 border-b border-border bg-background/95 backdrop-blur">
          <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-5 sm:px-8">
            <div>
              <p className="text-sm font-semibold text-foreground">Operator workspace</p>
              <p className="text-[11px] text-muted-foreground">Sample data for design review</p>
            </div>
            <div className="flex items-center gap-3">
              <span className="hidden rounded-md bg-secondary px-2 py-1 text-[11px] text-secondary-foreground sm:inline">
                Operator
              </span>
              <span className="grid size-8 place-items-center rounded-full bg-primary text-xs font-semibold text-primary-foreground">
                {name.charAt(0).toUpperCase()}
              </span>
              <button
                type="button"
                onClick={handleSignOut}
                aria-label="Sign out"
                className="grid size-8 place-items-center rounded-md border border-border text-muted-foreground hover:text-primary"
              >
                <LogOut className="size-4" />
              </button>
            </div>
          </div>
        </header>

        <nav aria-label="Operator navigation, compact" className="flex gap-2 border-b border-border px-5 py-3 lg:hidden">
          {groups.flatMap((group) => group.links).map((link) => (
            <Link
              key={link.label}
              href={link.href}
              className={cn(
                "shrink-0 rounded-md px-3 py-2 text-xs font-medium",
                pathname === link.href ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground"
              )}
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <motion.main
          initial={{ opacity: 0, y: reduceMotion ? 0 : 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: reduceMotion ? 0 : 0.5, ease: [0.22, 1, 0.36, 1] }}
          className="mx-auto max-w-7xl px-5 py-8 sm:px-8 sm:py-10"
        >
          {children}

          <Link href="/" className="mt-10 inline-flex items-center gap-1.5 text-xs font-medium text-primary hover:underline">
            Back to railway express
            <ArrowUpRight className="size-3.5" />
          </Link>
        </motion.main>
      </div>
    </div>
  )
}
