import { RoleShell } from "@/components/dashboard/role-shell"

export default function TripsPage() {
  return (
    <RoleShell>
      <div className="max-w-2xl">
        <h1 className="text-3xl font-semibold tracking-tight text-foreground">My trips</h1>
        <p className="mt-2 text-sm text-muted-foreground">Dated schedules for your trains will appear here.</p>
        <div className="mt-8 border border-border bg-card px-6 py-8">
          <p className="text-sm font-medium">Layout reserved</p>
          <p className="mt-2 text-xs leading-5 text-muted-foreground">This screen will be connected in a later task.</p>
        </div>
      </div>
    </RoleShell>
  )
}
