"use client"

import { AnimatePresence, motion, useReducedMotion } from "framer-motion"
import { ArrowRight, Minus, Plus } from "lucide-react"
import Link from "next/link"
import { useState } from "react"

const faqs = [
  {
    question: "Is my seat guaranteed once I pay?",
    answer:
      "Seats are held for 10 minutes while payment completes. After SSLCOMMERZ verifies success, the booking is confirmed and those seats move from held to sold.",
  },
  {
    question: "What is a PNR?",
    answer:
      "It is the short reference number on your confirmed ticket. You can find any confirmed booking again in My Bookings using your account.",
  },
  {
    question: "Which payment methods are supported?",
    answer:
      "Payments run through SSLCOMMERZ sandbox only. No real money moves in this demo, and no card details are stored by Railway Express.",
  },
  {
    question: "How many seats can I book at once?",
    answer:
      "There is no per-person limit. You can book as many tickets as are available on that train and date.",
  },
  {
    question: "Can I pick a coach or seat number?",
    answer:
      "Not in this version. We show a seat count only — there are no seat classes or specific seat numbers.",
  },
  {
    question: "Can I cancel or get a refund?",
    answer:
      "Not in this version. Unpaid holds expire after 10 minutes and release their seats; confirmed bookings cannot be changed or refunded.",
  },
  {
    question: "How do I get help?",
    answer:
      "Support is simulated in this demo. Password reset requests and booking events are logged, but no real email or SMS is sent.",
  },
]

export function FaqSection() {
  const [openIndex, setOpenIndex] = useState<number | null>(0)
  const reduceMotion = useReducedMotion()

  return (
    <section id="faq" className="border-t border-border bg-muted py-20 sm:py-24">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <div className="grid gap-12 lg:grid-cols-[0.8fr_1.2fr] lg:gap-20">
          <div>
            <p className="text-xs font-medium tracking-[0.16em] text-primary">HELP CENTRE</p>
            <h2 className="mt-4 max-w-sm text-3xl font-semibold leading-tight tracking-tight sm:text-4xl">
              Frequently asked questions
            </h2>
            <p className="mt-5 max-w-sm text-sm leading-6 text-muted-foreground">
              Can&apos;t find an answer? Your booking details and PNR are always in My Bookings.
            </p>
            <Link
              href="/bookings"
              className="mt-5 inline-flex items-center gap-1.5 text-sm font-medium text-primary hover:underline"
            >
              Go to My Bookings
              <ArrowRight className="size-4" />
            </Link>
          </div>

          <div className="border-t border-border">
            {faqs.map((faq, index) => {
              const open = openIndex === index
              return (
                <div key={faq.question} className="border-b border-border">
                  <button
                    type="button"
                    aria-expanded={open}
                    onClick={() => setOpenIndex(open ? null : index)}
                    className="flex w-full items-center justify-between gap-4 py-5 text-left text-sm font-medium hover:text-primary"
                  >
                    <span>{faq.question}</span>
                    <span className="grid size-6 shrink-0 place-items-center text-muted-foreground">
                      {open ? <Minus className="size-4" /> : <Plus className="size-4" />}
                    </span>
                  </button>
                  <AnimatePresence initial={false}>
                    {open && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: reduceMotion ? 0 : 0.28, ease: [0.22, 1, 0.36, 1] }}
                        className="overflow-hidden"
                      >
                        <p className="max-w-2xl pb-5 text-sm leading-6 text-muted-foreground">{faq.answer}</p>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              )
            })}
          </div>
        </div>
      </div>
    </section>
  )
}
