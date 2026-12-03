"use client"

import { AnimatePresence, motion, useReducedMotion } from "framer-motion"
import { ArrowUpRight, Menu, TrainFront, X } from "lucide-react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { useEffect, useState } from "react"

import { NavbarUserMenu } from "@/components/passenger/navbar-user-menu"
import { authClient } from "@/lib/auth-client"
import { cn } from "@/lib/utils"

const navLinks = [
  { label: "Home", href: "/" },
  { label: "Find Trains", href: "/#search" },
  { label: "My Bookings", href: "/bookings" },
  { label: "About Us", href: "/#faq" },
  { label: "Contact", href: "/#contact" },
]

export function SiteHeader() {
  const [scrolled, setScrolled] = useState(false)
  const [open, setOpen] = useState(false)
  const pathname = usePathname()
  const reduceMotion = useReducedMotion()
  const { data: session, isPending } = authClient.useSession()

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24)
    onScroll()
    window.addEventListener("scroll", onScroll, { passive: true })
    return () => window.removeEventListener("scroll", onScroll)
  }, [])

  if (pathname.startsWith("/dashboard")) return null

  const solid = scrolled || pathname !== "/"
  const textClass = solid ? "text-foreground" : "text-white/90"
  const ease = [0.22, 1, 0.36, 1] as const

  return (
    <motion.header
      initial={{ y: reduceMotion ? 0 : -20, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: reduceMotion ? 0 : 0.6, ease }}
      className={cn(
        "fixed inset-x-0 top-0 z-50 transition-all duration-300",
        solid
          ? "border-b border-border bg-background/95 shadow-[0_1px_14px_rgba(30,42,38,0.08)] backdrop-blur"
          : "bg-transparent"
      )}
    >
      <div className="mx-auto flex h-18 max-w-7xl items-center gap-8 px-5 sm:px-8">
        <Link href="/" className="flex items-center gap-2.5" aria-label="Railway Express home">
          <motion.span
            whileHover={reduceMotion ? undefined : { rotate: -8 }}
            className="grid size-8 place-items-center rounded-md bg-amber text-board"
          >
            <TrainFront className="size-4" strokeWidth={2.2} />
          </motion.span>
          <span className={cn("text-base font-semibold tracking-tight", textClass)}>Railway Express</span>
        </Link>

        <nav aria-label="Main navigation" className="hidden items-center gap-7 lg:flex">
          {navLinks.map((link) => {
            const active = link.href === "/" && pathname === "/"
            return (
              <motion.div key={link.label} whileHover={reduceMotion ? undefined : { y: -2 }} className="relative">
                <Link
                  href={link.href}
                  className={cn(
                    "text-sm transition-colors hover:text-amber focus-visible:text-amber",
                    textClass,
                    active && "font-medium"
                  )}
                >
                  {link.label}
                </Link>
                {active && (
                  <motion.span
                    layoutId="active-nav-indicator"
                    className="absolute -bottom-1.5 left-0 right-0 h-px bg-amber"
                    transition={{ duration: reduceMotion ? 0 : 0.35, ease }}
                  />
                )}
              </motion.div>
            )
          })}
        </nav>

        <div className="ml-auto hidden items-center gap-3 lg:flex">
          {isPending ? (
            <span className="size-8 animate-pulse rounded-full bg-muted" aria-hidden="true" />
          ) : session?.user ? (
            <NavbarUserMenu solid={solid} />
          ) : (
            <>
              <motion.div whileHover={reduceMotion ? undefined : { y: -2 }}>
                <Link href="/signin" className={cn("text-sm transition-colors hover:text-amber", textClass)}>
                  Sign In
                </Link>
              </motion.div>
              <motion.div whileHover={reduceMotion ? undefined : { y: -2 }} whileTap={reduceMotion ? undefined : { scale: 0.97 }}>
                <Link
                  href="/signup"
                  className={cn(
                    "inline-flex items-center gap-1.5 rounded-md px-3.5 py-2 text-sm font-medium transition-colors",
                    solid ? "bg-primary text-primary-foreground" : "bg-white text-board"
                  )}
                >
                  Get Started
                  <ArrowUpRight className="size-3.5" />
                </Link>
              </motion.div>
            </>
          )}
        </div>

        <motion.button
          type="button"
          aria-label={open ? "Close menu" : "Open menu"}
          aria-expanded={open}
          onClick={() => setOpen((value) => !value)}
          whileTap={reduceMotion ? undefined : { scale: 0.94 }}
          className={cn(
            "ml-auto grid size-9 place-items-center rounded-md border lg:hidden",
            solid ? "border-border" : "border-white/30"
          )}
        >
          {open ? <X className={cn("size-5", textClass)} /> : <Menu className={cn("size-5", textClass)} />}
        </motion.button>
      </div>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: reduceMotion ? 0 : 0.32, ease }}
            className="overflow-hidden border-t border-border bg-background lg:hidden"
          >
            <motion.nav
              aria-label="Mobile navigation"
              initial="hidden"
              animate="show"
              variants={{ hidden: {}, show: { transition: { staggerChildren: reduceMotion ? 0 : 0.06 } } }}
              className="mx-auto flex max-w-7xl flex-col gap-1 px-5 py-4 sm:px-8"
            >
              {session?.user && (
                <div className="mb-2 border-b border-border px-1 pb-3">
                  <NavbarUserMenu solid />
                </div>
              )}

              {[
                ...navLinks,
                ...(session?.user ? [] : [
                  { label: "Sign In", href: "/signin" },
                  { label: "Get Started", href: "/signup" },
                ]),
              ].map((link) => (
                <motion.div
                  key={link.label}
                  variants={{ hidden: { opacity: 0, x: reduceMotion ? 0 : -10 }, show: { opacity: 1, x: 0 } }}
                >
                  <Link
                    href={link.href}
                    onClick={() => setOpen(false)}
                    className="block rounded-md px-3 py-2.5 text-sm text-foreground hover:bg-muted"
                  >
                    {link.label}
                  </Link>
                </motion.div>
              ))}
            </motion.nav>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.header>
  )
}
