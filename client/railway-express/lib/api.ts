const API_BASE = process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:5000/api/v1";

export type Role = "Passenger" | "Operator" | "Admin";

export type AdminUser = {
  _id?: string;
  id?: string;
  name: string;
  email: string;
  role: Role;
  isActive?: boolean;
};

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(`${API_BASE}${path}`, {
    credentials: "include",
    ...init,
    headers: {
      "Content-Type": "application/json",
      ...init?.headers,
    },
  });

  if (!response.ok) {
    const body = await response.json().catch(() => null);
    throw new Error(body?.error?.message ?? "Request failed.");
  }

  return response.json() as Promise<T>;
}

export const api = {
  session: {
    getCurrent: () => request<{ data: { user: AdminUser; session: { expiresAt: string } } }>("/session"),
  },
  admin: {
    listUsers: () => request<{ data: AdminUser[] }>("/admin/users"),
    updateUserRole: (userId: string, role: Role) =>
      request<{ data: AdminUser }>(`/admin/users/${encodeURIComponent(userId)}`, {
        method: "PATCH",
        body: JSON.stringify({ role }),
      }),
  },
};
