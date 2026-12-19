"use client";
import { useState } from "react";
import { CircleDollarSign, Hourglass } from "lucide-react";
import { useFetch } from "@/lib/api";
import type { Booking, Transaction } from "@/lib/types";
import { bdt, cn, fmtDate } from "@/lib/utils";
import { EmptyState, ErrorState, Modal, PageHeader, StatCard, StatusBadge, TableSkeleton } from "@/components/ui";

interface Data { totalRevenue: number; transactions: Transaction[]; awaiting: Booking[] }
const FILTERS = ["all", "paid", "pending", "failed", "refunded"] as const;

export default function AdminTransactions() {
  const [status, setStatus] = useState<(typeof FILTERS)[number]>("all");
  const { data, loading, error, reload } = useFetch<Data>(`/api/admin/transactions${status === "all" ? "" : `?status=${status}`}`, true);
  const [view, setView] = useState<Transaction | null>(null);
  return (
    <>
      <PageHeader title="Transactions" text="Monitor every payment on the platform." />
      {data && (
        <div className="mb-6 grid gap-4 sm:grid-cols-2">
          <StatCard label="Total platform revenue" value={bdt(data.totalRevenue)} icon={<CircleDollarSign className="h-5 w-5" />} />
          <StatCard label="Completed bookings awaiting payment" value={data.awaiting.length} icon={<Hourglass className="h-5 w-5" />} hint={`${bdt(data.awaiting.reduce((s, b) => s + b.totalAmount, 0))} outstanding`} />
        </div>
      )}
      <div className="mb-5 flex flex-wrap gap-2">{FILTERS.map((f) => <button key={f} onClick={() => setStatus(f)} className={cn("rounded-full border px-4 py-1.5 text-sm font-semibold capitalize", status === f ? "border-pine-800 bg-pine-800 text-white" : "border-pine-200 bg-white hover:bg-mist")}>{f}</button>)}</div>
      {loading ? <TableSkeleton /> : error || !data ? <ErrorState message={error || "No data"} onRetry={reload} /> : !data.transactions.length ? <EmptyState title="No transactions found" /> : (
        <div className="card overflow-x-auto">
          <table className="w-full min-w-[860px]">
            <thead><tr><th className="th">Transaction ID</th><th className="th">Customer</th><th className="th">Manager</th><th className="th">Amount</th><th className="th">Method</th><th className="th">Status</th><th className="th">Date</th><th className="th" /></tr></thead>
            <tbody className="divide-y divide-mist">
              {data.transactions.map((t) => (
                <tr key={t._id}><td className="td font-mono text-xs">{t.transactionId}</td><td className="td font-semibold">{t.customerName}</td><td className="td">{t.managerName}</td><td className="td font-semibold">{bdt(t.amount)}</td><td className="td capitalize">{t.method}</td><td className="td"><StatusBadge status={t.status} /></td><td className="td">{fmtDate(t.createdAt)}</td><td className="td text-right"><button className="btn-outline btn-sm" onClick={() => setView(t)}>Details</button></td></tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <Modal open={!!view} onClose={() => setView(null)} title="Transaction details">
        {view && <dl className="space-y-3 text-sm">{[["Transaction ID", view.transactionId], ["Customer", `${view.customerName}${view.customerEmail ? ` (${view.customerEmail})` : ""}`], ["Catering manager", view.managerName || "—"], ["Package", view.packageName || "—"], ["Amount", bdt(view.amount)], ["Method", view.method], ["Status", view.status], ["Date", fmtDate(view.createdAt)]].map(([k, v]) => <div key={k} className="leader"><dt className="text-ink/60">{k}</dt><dd className="font-semibold capitalize">{v}</dd></div>)}</dl>}
      </Modal>
    </>
  );
}
