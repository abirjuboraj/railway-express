import Link from "next/link"

import { TrainForm } from "@/components/admin/train-form"
import { RoleShell } from "@/components/dashboard/role-shell"
import { buttonVariants } from "@/components/ui/button"
import { cn } from "@/lib/utils"

export default function AddTrainPage() {
  return (
    <RoleShell>
      <div className="max-w-6xl">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-3xl font-semibold tracking-tight text-foreground">Add a train</h1>
            <p className="mt-2 text-sm text-muted-foreground">Create a reusable train definition.</p>
          </div>
          <Link href="/dashboard/trains" className={cn(buttonVariants({ variant: "outline", size: "sm" }))}>
            Back to trains
          </Link>
        </div>
        <div className="mt-8">
          <TrainForm />
        </div>
      </div>
    </RoleShell>
  )
}
