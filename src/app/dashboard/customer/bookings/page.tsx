"use client";
import { useState } from "react";
import { useFetch } from "@/lib/api";
import type { Booking, Transaction } from "@/lib/types";
import { bdt, fmtDate, cn } from "@/lib/utils";
import { EmptyState, ErrorState, PageHeader, StatusBadge, TableSkeleton } from "@/components/ui";
import { BookingsTable } from "@/components/BookingParts";

export default function CustomerBookings() {
  const [tab, setTab] = useState<"bookings" | "payments">("bookings");
  const bookings = useFetch<Booking[]>("/api/bookings/my", true);
  const payments = useFetch<Transaction[]>(tab === "payments" ? "/api/payments/my" : null, true);

  return (
    <>
      <PageHeader title="My bookings" text="Track requests, events and payments." />
      <div className="mb-5 inline-flex rounded-menu border border-mist bg-white p-1">
        {(["bookings", "payments"] as const).map((t) => (
          <button key={t} onClick={() => setTab(t)} className={cn("rounded px-4 py-1.5 text-sm font-semibold", tab === t ? "bg-pine-800 text-white" : "text-ink/70 hover:bg-mist")}>{t === "bookings" ? "Bookings" : "Payment history"}</button>
        ))}
      </div>
      {tab === "bookings" ? (
        bookings.loading ? <TableSkeleton /> : bookings.error ? <ErrorState message={bookings.error} onRetry={bookings.reload} /> :
          !bookings.data?.length ? <EmptyState title="You haven’t booked anything yet" text="Browse packages and send your first booking request." /> :
            <BookingsTable rows={bookings.data} detailBase="/dashboard/customer/bookings" />
      ) : payments.loading ? <TableSkeleton /> : payments.error ? <ErrorState message={payments.error} onRetry={payments.reload} /> :
        !payments.data?.length ? <EmptyState title="No payments yet" text="Once a completed event is paid, the receipt appears here." /> : (
          <div className="card overflow-x-auto">
            <table className="w-full min-w-[640px]">
              <thead><tr><th className="th">Transaction ID</th><th className="th">Package</th><th className="th">Amount</th><th className="th">Method</th><th className="th">Status</th><th className="th">Date</th></tr></thead>
              <tbody className="divide-y divide-mist">
                {payments.data.map((t) => (
                  <tr key={t._id}><td className="td font-mono text-xs">{t.transactionId}</td><td className="td">{t.packageName}</td><td className="td font-semibold">{bdt(t.amount)}</td><td className="td capitalize">{t.method}</td><td className="td"><StatusBadge status={t.status} /></td><td className="td">{fmtDate(t.createdAt)}</td></tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
    </>
  );
}
