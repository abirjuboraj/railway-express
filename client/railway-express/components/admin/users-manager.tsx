"use client"

import { useEffect, useState } from "react"

import { Button } from "@/components/ui/button"
import { api, type AdminUser, type Role } from "@/lib/api"

const roles: Role[] = ["Passenger", "Operator", "Admin"]

export function UsersManager() {
  const [users, setUsers] = useState<AdminUser[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [pendingId, setPendingId] = useState<string | null>(null)

  useEffect(() => {
    api.admin
      .listUsers()
      .then((result) => setUsers(result.data))
      .catch(() => setError("We couldn't load users. Check that the API server is running."))
      .finally(() => setLoading(false))
  }, [])

  async function changeRole(user: AdminUser, role: Role) {
    const userId = user._id ?? user.id
    if (!userId || user.role === role) return

    setPendingId(userId)
    setError(null)

    try {
      const result = await api.admin.updateUserRole(userId, role)
      setUsers((current) => current.map((item) => (item._id === userId || item.id === userId ? result.data : item)))
    } catch {
      setError("We couldn't change that role. You may not have permission.")
    } finally {
      setPendingId(null)
    }
  }

  return (
    <div className="max-w-4xl">
      <h1 className="text-3xl font-semibold tracking-tight text-foreground">Users</h1>
      <p className="mt-2 text-sm text-muted-foreground">Assign roles. New accounts always start as Passenger.</p>

      {error && (
        <p role="alert" className="mt-6 rounded-md bg-destructive/10 px-3 py-2 text-xs text-destructive">
          {error}
        </p>
      )}

      {loading ? (
        <p className="mt-8 text-sm text-muted-foreground">Loading users…</p>
      ) : (
        <div className="mt-8 border border-border bg-card">
          {users.length === 0 && <p className="px-5 py-8 text-sm text-muted-foreground">No users found.</p>}
          <div className="divide-y divide-border">
            {users.map((user) => {
              const userId = user._id ?? user.id
              return (
                <div key={userId} className="flex flex-wrap items-center justify-between gap-4 px-5 py-4">
                  <div>
                    <p className="text-sm font-medium text-foreground">{user.name}</p>
                    <p className="mt-1 text-xs text-muted-foreground">{user.email}</p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    {roles.map((role) => (
                      <Button
                        key={role}
                        type="button"
                        size="sm"
                        variant={user.role === role ? "default" : "outline"}
                        disabled={!userId || pendingId === userId}
                        onClick={() => changeRole(user, role)}
                      >
                        {role}
                      </Button>
                    ))}
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      )}
    </div>
  )
}
