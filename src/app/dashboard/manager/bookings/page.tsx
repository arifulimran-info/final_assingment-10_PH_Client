"use client";
import { useState } from "react";
import toast from "react-hot-toast";
import { api, useFetch } from "@/lib/api";
import type { Booking } from "@/lib/types";
import { bdt, fmtDate } from "@/lib/utils";
import { ConfirmDialog, EmptyState, ErrorState, Modal, PageHeader, StatusBadge, TableSkeleton } from "@/components/ui";
import { BookingDetailBody } from "@/components/BookingDetailBody";
import { cn } from "@/lib/utils";

const FILTERS = ["all", "pending", "confirmed", "rejected", "cancelled"] as const;

export default function ManagerBookings() {
  const { data, loading, error, reload } = useFetch<Booking[]>("/api/manager/bookings", true);
  const [filter, setFilter] = useState<(typeof FILTERS)[number]>("pending");
  const [view, setView] = useState<Booking | null>(null);
  const [act, setAct] = useState<{ b: Booking; action: "accept" | "reject" } | null>(null);
  const [busy, setBusy] = useState(false);

  const rows = (data || []).filter((b) => (filter === "all" ? true : filter === "confirmed" ? ["confirmed", "preparation", "in_progress", "completed"].includes(b.status) : b.status === filter));

  const run = async () => {
    if (!act) return;
    setBusy(true);
    try {
      await api(`/api/manager/bookings/${act.b._id}/respond`, { method: "PATCH", auth: true, body: { action: act.action } });
      toast.success(act.action === "accept" ? "Booking confirmed." : "Booking rejected.");
      setAct(null); reload();
    } catch (e) { toast.error(e instanceof Error ? e.message : "Action failed."); }
    finally { setBusy(false); }
  };

  return (
    <>
      <PageHeader title="Booking requests" text="Accept or reject requests based on your availability. Prices are fixed by the package." />
      <div className="mb-5 flex flex-wrap gap-2">
        {FILTERS.map((f) => <button key={f} onClick={() => setFilter(f)} className={cn("rounded-full border px-4 py-1.5 text-sm font-semibold capitalize", filter === f ? "border-pine-800 bg-pine-800 text-white" : "border-pine-200 bg-white hover:bg-mist")}>{f}</button>)}
      </div>
      {loading ? <TableSkeleton /> : error ? <ErrorState message={error} onRetry={reload} /> : !rows.length ? <EmptyState title="No booking requests here" text="New requests from customers will appear in this list." /> : (
        <div className="card overflow-x-auto">
          <table className="w-full min-w-[900px]">
            <thead><tr><th className="th">Customer</th><th className="th">Event</th><th className="th">Date</th><th className="th">Location</th><th className="th">Guests</th><th className="th">Package</th><th className="th">Total</th><th className="th">Status</th><th className="th" /></tr></thead>
            <tbody className="divide-y divide-mist">
              {rows.map((b) => (
                <tr key={b._id}>
                  <td className="td font-semibold">{b.customerName}</td><td className="td">{b.eventType}</td><td className="td">{fmtDate(b.eventDate)}</td>
                  <td className="td max-w-[180px] truncate" title={b.location}>{b.location}</td><td className="td">{b.guestCount}</td><td className="td">{b.packageName}</td>
                  <td className="td font-semibold">{bdt(b.totalAmount)}</td><td className="td"><StatusBadge status={b.status} /></td>
                  <td className="td"><div className="flex justify-end gap-1.5">
                    <button className="btn-outline btn-sm" onClick={() => setView(b)}>Details</button>
                    {b.status === "pending" && <><button className="btn-primary btn-sm" onClick={() => setAct({ b, action: "accept" })}>Accept</button><button className="btn-danger btn-sm" onClick={() => setAct({ b, action: "reject" })}>Reject</button></>}
                  </div></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <Modal wide open={!!view} onClose={() => setView(null)} title="Booking details">{view && <BookingDetailBody b={view} />}</Modal>
      <ConfirmDialog open={!!act} danger={act?.action === "reject"} loading={busy} title={act?.action === "accept" ? "Accept this booking?" : "Reject this booking?"}
        message={act?.action === "accept" ? "The booking becomes Confirmed. The customer pays only after you complete the event." : "The customer will be notified that you can’t serve this event."}
        confirmLabel={act?.action === "accept" ? "Accept booking" : "Reject booking"} onConfirm={run} onClose={() => setAct(null)} />
    </>
  );
}
