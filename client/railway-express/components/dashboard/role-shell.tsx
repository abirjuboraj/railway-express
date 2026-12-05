"use client"

import { AdminShell } from "@/components/admin/admin-shell"
import { DashboardShell } from "@/components/dashboard/dashboard-shell"
import { OperatorShell } from "@/components/operator/operator-shell"
import { authClient } from "@/lib/auth-client"

export function isAdminRole(role: string | undefined) {
  return role === "Admin"
}

export function isOperatorRole(role: string | undefined) {
  return role === "Operator"
}

export function isStaffRole(role: string | undefined) {
  return isAdminRole(role) || isOperatorRole(role)
}

export function RoleShell({ children }: { children: React.ReactNode }) {
  const { data: session } = authClient.useSession()
  const role = (session?.user as { role?: string } | undefined)?.role

  if (isAdminRole(role)) return <AdminShell>{children}</AdminShell>
  if (isOperatorRole(role)) return <OperatorShell>{children}</OperatorShell>

  return <DashboardShell>{children}</DashboardShell>
}
