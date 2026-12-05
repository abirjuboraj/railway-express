import { Suspense } from "react"

import { SearchPageContent } from "@/components/passenger/search-page-content"

export default function SearchPage() {
  return (
    <Suspense fallback={<div className="grid min-h-svh place-items-center bg-background text-sm text-muted-foreground">Loading search…</div>}>
      <SearchPageContent />
    </Suspense>
  )
}
