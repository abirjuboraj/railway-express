"use client"

import { RoleShell } from "@/components/dashboard/role-shell"
import { ProfileForm } from "@/components/passenger/profile-form"
import { authClient } from "@/lib/auth-client"

export function ProfileContent() {
  const { data: session, isPending } = authClient.useSession()

  return (
    <RoleShell>
      {isPending ? (
        <p className="text-sm text-muted-foreground">Loading profile…</p>
      ) : session?.user ? (
        <ProfileForm user={session.user as Parameters<typeof ProfileForm>[0]["user"]} />
      ) : (
        <p className="text-sm text-muted-foreground">Sign in to update your profile.</p>
      )}
    </RoleShell>
  )
}
