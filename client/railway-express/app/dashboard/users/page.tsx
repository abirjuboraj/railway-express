import { UsersManager } from "@/components/admin/users-manager"
import { RoleShell } from "@/components/dashboard/role-shell"

export default function UsersPage() {
  return (
    <RoleShell>
      <UsersManager />
    </RoleShell>
  )
}
