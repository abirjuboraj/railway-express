import { MyTrainsTable } from "@/components/admin/my-trains-table"
import { RoleShell } from "@/components/dashboard/role-shell"

export default function TrainsPage() {
  return (
    <RoleShell>
      <div className="max-w-7xl">
        <h1 className="text-3xl font-semibold tracking-tight text-foreground">Trains</h1>
        <p className="mt-2 text-sm text-muted-foreground">Review the train catalog and add new services.</p>
        <div className="mt-8">
          <MyTrainsTable />
        </div>
      </div>
    </RoleShell>
  )
}
