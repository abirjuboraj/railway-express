import type { Metadata } from "next"
import { Geist } from "next/font/google"

import "./globals.css"
import { SiteHeader } from "@/components/passenger/site-header"
import { cn } from "@/lib/utils"

const geist = Geist({ subsets: ["latin"], variable: "--font-geist" })

export const metadata: Metadata = {
  title: "Rail Express — Train search",
  description:
    "Search Bangladeshi trains, fares and available seats. Sandbox demo — no real money moves.",
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en" className={cn("antialiased", geist.variable)}>
      <body className="min-h-svh bg-background text-foreground">
        <a
          href="#content"
          className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded-md focus:bg-primary focus:px-3 focus:py-2 focus:text-primary-foreground"
        >
          Skip to content
        </a>
        <SiteHeader />
        <main id="content">{children}</main>
      </body>
    </html>
  )
}
