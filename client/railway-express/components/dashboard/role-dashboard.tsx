"use client"

import { AdminOverview } from "@/components/admin/admin-overview"
import { PassengerOverview } from "@/components/dashboard/passenger-overview"
import { isAdminRole, isOperatorRole, RoleShell } from "@/components/dashboard/role-shell"
import { OperatorOverview } from "@/components/operator/operator-overview"
import { authClient } from "@/lib/auth-client"

export function RoleDashboard() {
  const { data: session } = authClient.useSession()
  const role = (session?.user as { role?: string } | undefined)?.role

  const content = isAdminRole(role) ? <AdminOverview /> : isOperatorRole(role) ? <OperatorOverview /> : <PassengerOverview />

  return <RoleShell>{content}</RoleShell>
}
