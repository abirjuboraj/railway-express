"use client"

import { AdminOverview } from "@/components/admin/admin-overview"
import { PassengerOverview } from "@/components/dashboard/passenger-overview"
import { RoleShell, isStaffRole } from "@/components/dashboard/role-shell"
import { authClient } from "@/lib/auth-client"

export function RoleDashboard() {
  const { data: session } = authClient.useSession()
  const role = (session?.user as { role?: string } | undefined)?.role

  return (
    <RoleShell>{isStaffRole(role) ? <AdminOverview /> : <PassengerOverview />}</RoleShell>
  )
}
