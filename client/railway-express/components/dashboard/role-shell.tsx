"use client"

import { authClient } from "@/lib/auth-client"
import { AdminShell } from "@/components/admin/admin-shell"
import { DashboardShell } from "@/components/dashboard/dashboard-shell"

export function isStaffRole(role: string | undefined) {
  return role === "Admin" || role === "Operator"
}

export function RoleShell({ children }: { children: React.ReactNode }) {
  const { data: session } = authClient.useSession()
  const role = (session?.user as { role?: string } | undefined)?.role

  if (isStaffRole(role)) return <AdminShell>{children}</AdminShell>

  return <DashboardShell>{children}</DashboardShell>
}
