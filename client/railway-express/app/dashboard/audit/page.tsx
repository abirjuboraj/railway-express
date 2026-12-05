import { AuditLogTable } from "@/components/admin/audit-log-table"
import { RoleShell } from "@/components/dashboard/role-shell"

export default function AuditPage() {
  return (
    <RoleShell>
      <div className="max-w-7xl">
        <h1 className="text-3xl font-semibold tracking-tight text-foreground">Audit log</h1>
        <p className="mt-2 text-sm text-muted-foreground">Trace staff and admin changes with actor, action, target and time.</p>
        <div className="mt-8">
          <AuditLogTable />
        </div>
      </div>
    </RoleShell>
  )
}
