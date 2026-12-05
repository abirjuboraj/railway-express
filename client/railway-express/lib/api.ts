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

export type TrainType = "Express" | "Local" | "Other";

export type Train = {
  _id?: string;
  trainNumber: string;
  name: string;
  type: TrainType;
  origin: string;
  destination: string;
  departureTime: string;
  arrivalTime: string;
  fareBDT: number;
  isActive: boolean;
  createdBy?: string;
};

export type CreateTrainInput = Omit<Train, "_id" | "isActive">;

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
  search: {
    trains: (params: { from: string; to: string; date?: string; passengers?: number }) => {
      const query = new URLSearchParams();
      query.set("from", params.from);
      query.set("to", params.to);
      if (params.date) query.set("date", params.date);
      if (params.passengers) query.set("passengers", String(params.passengers));
      return request<{ data: Train[] }>(`/search/trains?${query.toString()}`);
    },
    train: (id: string) => request<{ data: Train }>(`/search/trains/${encodeURIComponent(id)}`),
  },
  trains: {
    list: () => request<{ data: Train[] }>("/trains"),
    create: (input: CreateTrainInput) =>
      request<{ data: Train }>("/trains", {
        method: "POST",
        body: JSON.stringify(input),
      }),
    get: (id: string) => request<{ data: Train }>(`/trains/${encodeURIComponent(id)}`),
    update: (id: string, input: CreateTrainInput) =>
      request<{ data: Train }>(`/trains/${encodeURIComponent(id)}`, {
        method: "PATCH",
        body: JSON.stringify(input),
      }),
    deactivate: (id: string) =>
      request<{ data: Train }>(`/trains/${encodeURIComponent(id)}/deactivate`, {
        method: "PATCH",
      }),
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
