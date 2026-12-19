"use client";
import { useState } from "react";
import { CircleDollarSign, Hourglass, ReceiptText } from "lucide-react";
import { useFetch } from "@/lib/api";
import type { Booking, Transaction } from "@/lib/types";
import { bdt, fmtDate } from "@/lib/utils";
import { EmptyState, ErrorState, Modal, PageHeader, StatCard, StatusBadge, TableSkeleton } from "@/components/ui";

interface Data { totalReceived: number; pendingAmount: number; successfulTransactions: number; transactions: Transaction[]; awaiting: Booking[] }

export default function ManagerPayments() {
  const { data, loading, error, reload } = useFetch<Data>("/api/manager/payments", true);
  const [view, setView] = useState<Transaction | null>(null);
  if (loading) return <><PageHeader title="Payments & revenue" /><TableSkeleton /></>;
  if (error || !data) return <ErrorState message={error || "No data"} onRetry={reload} />;
  return (
    <>
      <PageHeader title="Payments & revenue" text="Payment status updates only after the gateway confirms the payment on our server." />
      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard label="Total revenue received" value={bdt(data.totalReceived)} icon={<CircleDollarSign className="h-5 w-5" />} />
        <StatCard label="Successful transactions" value={data.successfulTransactions} icon={<ReceiptText className="h-5 w-5" />} />
        <StatCard label="Pending payments" value={bdt(data.pendingAmount)} icon={<Hourglass className="h-5 w-5" />} hint={`${data.awaiting.length} completed bookings awaiting payment`} />
      </div>

      <h2 className="mb-3 mt-8 text-lg font-bold text-pine-900">Completed bookings awaiting payment</h2>
      {!data.awaiting.length ? <EmptyState title="Nothing awaiting payment" /> : (
        <div className="card overflow-x-auto"><table className="w-full min-w-[600px]"><thead><tr><th className="th">Customer</th><th className="th">Package</th><th className="th">Event date</th><th className="th">Amount due</th></tr></thead>
          <tbody className="divide-y divide-mist">{data.awaiting.map((b) => <tr key={b._id}><td className="td font-semibold">{b.customerName}</td><td className="td">{b.packageName}</td><td className="td">{fmtDate(b.eventDate)}</td><td className="td font-semibold">{bdt(b.totalAmount)}</td></tr>)}</tbody></table></div>
      )}

      <h2 className="mb-3 mt-8 text-lg font-bold text-pine-900">Transactions</h2>
      {!data.transactions.length ? <EmptyState title="No transactions yet" /> : (
        <div className="card overflow-x-auto"><table className="w-full min-w-[700px]"><thead><tr><th className="th">Customer</th><th className="th">Amount</th><th className="th">Method</th><th className="th">Status</th><th className="th">Date</th><th className="th" /></tr></thead>
          <tbody className="divide-y divide-mist">{data.transactions.map((t) => <tr key={t._id}><td className="td font-semibold">{t.customerName}</td><td className="td font-semibold">{bdt(t.amount)}</td><td className="td capitalize">{t.method}</td><td className="td"><StatusBadge status={t.status} /></td><td className="td">{fmtDate(t.createdAt)}</td><td className="td text-right"><button className="btn-outline btn-sm" onClick={() => setView(t)}>Details</button></td></tr>)}</tbody></table></div>
      )}
      <Modal open={!!view} onClose={() => setView(null)} title="Transaction details">
        {view && <dl className="space-y-3 text-sm">
          {[["Transaction ID", view.transactionId], ["Customer", `${view.customerName}${view.customerEmail ? ` (${view.customerEmail})` : ""}`], ["Package", view.packageName || "—"], ["Amount", bdt(view.amount)], ["Method", view.method], ["Status", view.status], ["Date", fmtDate(view.createdAt)]].map(([k, v]) => <div key={k} className="leader"><dt className="text-ink/60">{k}</dt><dd className="font-semibold capitalize">{v}</dd></div>)}
        </dl>}
      </Modal>
    </>
  );
}
