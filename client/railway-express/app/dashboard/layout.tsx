import { SessionGate } from "@/components/dashboard/session-gate"

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return <SessionGate>{children}</SessionGate>
}
