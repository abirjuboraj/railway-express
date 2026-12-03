import { Lock, TrainFront } from "lucide-react"
import Link from "next/link"

const columns = [
  {
    title: "Travel",
    links: [
      { label: "Search trains", href: "/#search" },
      { label: "My bookings", href: "/bookings" },
      { label: "Create an account", href: "/signup" },
    ],
  },
  {
    title: "Popular routes",
    links: [
      { label: "Dhaka → Chattogram", href: "/#search" },
      { label: "Dhaka → Sylhet", href: "/#search" },
      { label: "Dhaka → Rajshahi", href: "/#search" },
    ],
  },
  {
    title: "Help",
    links: [
      { label: "How it works", href: "/#payments" },
      { label: "FAQ", href: "/#faq" },
      { label: "No refunds in this demo", href: "/#faq" },
    ],
  },
]

export function SiteFooter() {
  return (
    <footer id="contact" className="border-t border-border bg-background">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <div className="grid gap-10 py-14 lg:grid-cols-[1.2fr_0.8fr] lg:gap-16">
          <div className="flex items-center gap-2.5">
            <span className="grid size-8 place-items-center rounded-md bg-primary text-primary-foreground">
              <TrainFront className="size-4" strokeWidth={2.2} />
            </span>
            <span className="text-base font-semibold tracking-tight">Railway Express</span>
          </div>

          <div>
            <p className="text-sm font-medium">Eid and holiday rush alerts</p>
            <p className="mt-2 text-xs leading-5 text-muted-foreground">
              Alerts are simulated in this demo. No email or SMS is sent.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-8 sm:grid-cols-3 lg:col-span-2">
            {columns.map((column) => (
              <div key={column.title}>
                <p className="text-xs font-semibold uppercase tracking-[0.14em] text-foreground">{column.title}</p>
                <ul className="mt-4 space-y-2.5">
                  {column.links.map((link) => (
                    <li key={link.label}>
                      <Link href={link.href} className="text-xs text-muted-foreground hover:text-primary">
                        {link.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}

            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-foreground">Support</p>
              <ul className="mt-4 space-y-2.5 text-xs text-muted-foreground">
                <li>Help centre — FAQ</li>
                <li>Simulated support — no email delivery</li>
                <li>Sandbox payments only</li>
              </ul>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4 border-t border-border py-6">
          <p className="inline-flex items-center gap-2 text-xs text-muted-foreground">
            <Lock className="size-3.5 text-primary" />
            Processed by SSLCOMMERZ sandbox · No real money moves
          </p>
          <p className="text-xs text-muted-foreground">Independent demo — not affiliated with Bangladesh Railway.</p>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4 border-t border-border py-6 text-[11px] text-muted-foreground">
          <p>© 2026 Railway Express. All rights reserved.</p>
          <p>
            Photo:{" "}
            <a
              href="https://commons.wikimedia.org/wiki/File:Parabat_Express.jpg"
              target="_blank"
              rel="noreferrer"
              className="underline underline-offset-2 hover:text-foreground"
            >
              Ifthekhar Omer
            </a>{" "}
            ·{" "}
            <a
              href="https://creativecommons.org/licenses/by-sa/4.0/"
              target="_blank"
              rel="noreferrer"
              className="underline underline-offset-2 hover:text-foreground"
            >
              CC BY-SA 4.0
            </a>
          </p>
        </div>
      </div>
    </footer>
  )
}
