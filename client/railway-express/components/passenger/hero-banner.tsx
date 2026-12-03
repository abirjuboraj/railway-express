"use client"

import { motion, useReducedMotion } from "framer-motion"
import { ArrowRight } from "lucide-react"
import Image from "next/image"
import Link from "next/link"

import { SearchPanel } from "@/components/passenger/search-panel"

export function HeroBanner() {
  const reduceMotion = useReducedMotion()
  const ease = [0.22, 1, 0.36, 1] as const

  const container = {
    hidden: {},
    show: { transition: { staggerChildren: reduceMotion ? 0 : 0.1, delayChildren: reduceMotion ? 0 : 0.15 } },
  }

  const rise = {
    hidden: { opacity: 0, y: reduceMotion ? 0 : 22 },
    show: { opacity: 1, y: 0, transition: { duration: reduceMotion ? 0 : 0.6, ease } },
  }

  const revealImage = {
    hidden: { opacity: 0, scale: reduceMotion ? 1 : 1.06 },
    show: { opacity: 1, scale: 1, transition: { duration: reduceMotion ? 0 : 1.1, ease } },
  }

  return (
    <motion.section
      aria-labelledby="hero-title"
      variants={container}
      initial="hidden"
      animate="show"
      className="relative isolate overflow-hidden bg-board pt-32 pb-16 sm:pt-36 lg:pt-40 lg:pb-24"
    >
      <motion.div
        variants={revealImage}
        className="absolute inset-0 z-0"
      >
        <Image
          src="/bangladesh-intercity-train.jpg"
          alt="Bangladesh intercity train at Sylhet railway station"
          fill
          priority
          sizes="100vw"
          className="object-cover object-[62%_center]"
        />
      </motion.div>
      <div
        aria-hidden="true"
        className="absolute inset-0 z-10"
        style={{
          background:
            "linear-gradient(90deg, rgba(7,59,42,0.95) 0%, rgba(7,59,42,0.78) 42%, rgba(7,59,42,0.22) 100%)",
        }}
      />

      <div className="relative z-20 mx-auto max-w-7xl px-5 sm:px-8">
        <div className="max-w-3xl">
          <motion.p
            variants={rise}
            className="text-[11px] font-semibold tracking-[0.22em] text-amber"
          >
            EXPLORE BANGLADESH BY RAIL
          </motion.p>

          <motion.h1
            variants={rise}
            id="hero-title"
            className="mt-5 max-w-2xl text-4xl font-semibold leading-[1.08] tracking-tight text-white sm:text-5xl lg:text-6xl"
          >
            Every Journey Begins With a Better Booking.
          </motion.h1>

          <motion.p
            variants={rise}
            className="mt-6 max-w-xl text-base leading-7 text-white/80 sm:text-lg"
          >
            Discover destinations, compare train schedules, and book your railway tickets across Bangladesh — all in
            one place.
          </motion.p>

          <motion.div variants={rise} className="mt-8 flex flex-wrap items-center gap-3">
            <motion.div whileHover={reduceMotion ? undefined : { y: -2 }} whileTap={reduceMotion ? undefined : { scale: 0.98 }}>
              <Link
                href="/#search"
                className="inline-flex items-center gap-2 rounded-md bg-amber px-5 py-3 text-sm font-semibold text-board hover:bg-amber/90"
              >
                Find Your Train
                <ArrowRight className="size-4" />
              </Link>
            </motion.div>
            <motion.div whileHover={reduceMotion ? undefined : { y: -2 }} whileTap={reduceMotion ? undefined : { scale: 0.98 }}>
              <Link
                href="/#search"
                className="inline-flex items-center gap-2 rounded-md border border-white/35 px-5 py-3 text-sm font-medium text-white hover:bg-white/10"
              >
                Explore Routes
                <ArrowRight className="size-4" />
              </Link>
            </motion.div>
          </motion.div>

          <motion.p variants={rise} className="mt-6 text-xs text-white/55">
            Your journey, made simpler.
          </motion.p>
        </div>

        <div className="mt-12">
          <SearchPanel />
          <p className="mt-3 text-[11px] text-white/50">
            Photo:{" "}
            <a
              href="https://commons.wikimedia.org/wiki/File:Parabat_Express.jpg"
              target="_blank"
              rel="noreferrer"
              className="underline underline-offset-2 hover:text-white"
            >
              Ifthekhar Omer
            </a>{" "}
            ·{" "}
            <a
              href="https://creativecommons.org/licenses/by-sa/4.0/"
              target="_blank"
              rel="noreferrer"
              className="underline underline-offset-2 hover:text-white"
            >
              CC BY-SA 4.0
            </a>
          </p>
        </div>
      </div>
    </motion.section>
  )
}
