import Link from "next/link"

export function AdminPlaceholder({
  title,
  description,
}: {
  title: string
  description: string
}) {
  return (
    <div className="max-w-2xl">
      <h1 className="text-3xl font-semibold tracking-tight text-foreground">{title}</h1>
      <p className="mt-2 text-sm text-muted-foreground">{description}</p>

      <div className="mt-8 border border-border bg-card px-6 py-8">
        <p className="text-sm font-medium text-foreground">Layout reserved</p>
        <p className="mt-2 text-xs leading-5 text-muted-foreground">
          This screen is part of the approved admin scope. Its data and controls will be connected in a later task.
        </p>
        <Link href="/dashboard" className="mt-5 inline-flex text-xs font-medium text-primary hover:underline">
          Return to overview
        </Link>
      </div>
    </div>
  )
}
