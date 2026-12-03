import { RoleShell } from "@/components/dashboard/role-shell"

export default function ProfilePage() {
  return (
    <RoleShell>
      <div className="max-w-2xl">
        <h1 className="text-3xl font-semibold tracking-tight text-foreground">Update profile</h1>
        <p className="mt-2 text-sm text-muted-foreground">Your account details are read from Better Auth.</p>

        <div className="mt-8 border border-border bg-card">
          <div className="border-b border-border px-5 py-4">
            <h2 className="text-sm font-semibold">Account details</h2>
          </div>
          <dl className="divide-y divide-border text-sm">
            <div className="flex items-center justify-between gap-4 px-5 py-4">
              <dt className="text-muted-foreground">Role</dt>
              <dd className="font-medium text-primary">From your session</dd>
            </div>
            <div className="flex items-center justify-between gap-4 px-5 py-4">
              <dt className="text-muted-foreground">Status</dt>
              <dd className="font-medium">Active</dd>
            </div>
          </dl>
        </div>

        <p className="mt-6 text-xs text-muted-foreground">Editing these details will be connected in a later task.</p>
      </div>
    </RoleShell>
  )
}
