import { TrainEdit } from "@/components/admin/train-edit"
import { RoleShell } from "@/components/dashboard/role-shell"

export default function TrainEditPage() {
  return (
    <RoleShell>
      <div className="max-w-6xl">
        <h1 className="text-3xl font-semibold tracking-tight text-foreground">Update train</h1>
        <p className="mt-2 text-sm text-muted-foreground">Change the reusable train definition.</p>
        <div className="mt-8">
          <TrainEdit />
        </div>
      </div>
    </RoleShell>
  )
}
