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

export type BookingTraveller = {
  fullName: string;
  age: number;
  gender: string;
  idNumber?: string;
};

export type CreateBookingInput = {
  trainId: string;
  quantity: number;
  travellers: BookingTraveller[];
  contactEmail: string;
  contactPhone: string;
};

export type Booking = {
  _id: string;
  userId: string;
  trainId: string;
  trainNumber: string;
  trainName: string;
  status: "HELD" | "CONFIRMED" | "EXPIRED";
  quantity: number;
  farePerTicketBDT: number;
  totalBDT: number;
  travellers: BookingTraveller[];
  contactEmail: string;
  contactPhone: string;
  expiresAt: string;
  createdAt: string;
};

export type Payment = {
  _id: string;
  bookingId: string;
  bookingReference?: string;
  amountBDT: number;
  provider: "SSLCOMMERZ";
  environment: "sandbox";
  status: "PENDING" | "SUCCESS" | "FAILED";
  transactionId?: string;
  merchantTranId?: string;
  createdAt: string;
  updatedAt: string;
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
  search: {
    trains: (params?: { from?: string; to?: string; date?: string; passengers?: number }) => {
      const query = new URLSearchParams();
      if (params?.from) query.set("from", params.from);
      if (params?.to) query.set("to", params.to);
      if (params?.date) query.set("date", params.date);
      if (params?.passengers) query.set("passengers", String(params.passengers));
      const suffix = query.toString();
      return request<{ data: Train[] }>(`/search/trains${suffix ? `?${suffix}` : ""}`);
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
  bookings: {
    get: (id: string) => request<{ data: Booking }>(`/bookings/${encodeURIComponent(id)}`),
    create: (input: CreateBookingInput) => {
      const idempotencyKey =
        typeof crypto !== "undefined" && "randomUUID" in crypto
          ? crypto.randomUUID()
          : `${Date.now()}-${Math.random().toString(36).slice(2)}`;
      return request<{ data: Booking }>("/bookings", {
        method: "POST",
        headers: { "Idempotency-Key": idempotencyKey },
        body: JSON.stringify(input),
      });
    },
  },
  payments: {
    init: (bookingId: string) =>
      request<{ data: { gatewayUrl: string | null } }>("/payments/init", {
        method: "POST",
        body: JSON.stringify({ bookingId }),
      }),
    list: () => request<{ data: Payment[] }>("/payments"),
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
