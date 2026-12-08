import { RoleShell } from "@/components/dashboard/role-shell"
import { TransactionsManager } from "@/components/admin/transactions-manager"

export default function TransactionsPage() {
  return (
    <RoleShell>
      <TransactionsManager />
    </RoleShell>
  )
}
