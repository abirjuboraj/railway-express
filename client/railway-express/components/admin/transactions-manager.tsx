"use client"

import { useEffect, useState } from "react"

import { Badge } from "@/components/ui/badge"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { api, type Payment } from "@/lib/api"

export function TransactionsManager() {
  const [payments, setPayments] = useState<Payment[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    api.payments
      .list()
      .then((result) => setPayments(result.data))
      .catch(() => setError("We couldn't load transactions. Check that the API server is running."))
      .finally(() => setLoading(false))
  }, [])

  const successful = payments.filter((payment) => payment.status === "SUCCESS")
  const collectedBDT = successful.reduce((sum, payment) => sum + payment.amountBDT, 0)

  return (
    <div>
      <h1 className="text-3xl font-semibold tracking-tight text-foreground">Transactions</h1>
      <p className="mt-2 text-sm text-muted-foreground">
        All sandbox payment records collected for railway ticket bookings.
      </p>

      {error && (
        <p role="alert" className="mt-6 rounded-md bg-destructive/10 px-3 py-2 text-xs text-destructive">
          {error}
        </p>
      )}

      <div className="mt-8 grid gap-4 sm:grid-cols-3">
        <div className="border border-border bg-card px-5 py-4">
          <p className="text-xs text-muted-foreground">Total records</p>
          <p className="mt-1 text-2xl font-semibold tabular-nums">{payments.length}</p>
        </div>
        <div className="border border-border bg-card px-5 py-4">
          <p className="text-xs text-muted-foreground">Successful</p>
          <p className="mt-1 text-2xl font-semibold tabular-nums">{successful.length}</p>
        </div>
        <div className="border border-border bg-card px-5 py-4">
          <p className="text-xs text-muted-foreground">Sandbox collected</p>
          <p className="mt-1 text-2xl font-semibold tabular-nums">{collectedBDT} BDT</p>
        </div>
      </div>

      {loading ? (
        <p className="mt-8 text-sm text-muted-foreground">Loading transactions…</p>
      ) : (
        <div className="mt-6 border border-border bg-card">
          {payments.length === 0 && !error && (
            <p className="px-5 py-8 text-sm text-muted-foreground">No transactions recorded yet.</p>
          )}
          {payments.length > 0 && (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Transaction</TableHead>
                  <TableHead>Booking</TableHead>
                  <TableHead>Reference</TableHead>
                  <TableHead>Amount</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Provider</TableHead>
                  <TableHead>Date</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {payments.map((payment) => (
                  <TableRow key={payment._id}>
                    <TableCell className="max-w-48 truncate font-mono text-xs">
                      {payment.transactionId ?? payment._id}
                    </TableCell>
                    <TableCell className="max-w-40 truncate font-mono text-xs">{payment.bookingId}</TableCell>
                    <TableCell className="font-mono text-xs">{payment.bookingReference ?? "—"}</TableCell>
                    <TableCell className="tabular-nums">{payment.amountBDT} BDT</TableCell>
                    <TableCell>
                      <Badge
                        variant={
                          payment.status === "SUCCESS"
                            ? "default"
                            : payment.status === "FAILED"
                              ? "destructive"
                              : "secondary"
                        }
                      >
                        {payment.status}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-xs text-muted-foreground">
                      {payment.provider} · {payment.environment}
                    </TableCell>
                    <TableCell className="whitespace-nowrap text-xs text-muted-foreground">
                      {new Date(payment.createdAt).toLocaleString()}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </div>
      )}

      <p className="mt-4 text-[11px] text-muted-foreground">
        Sandbox records only. No real money is collected and there is no refund flow.
      </p>
    </div>
  )
}
