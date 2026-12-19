"use client";
import { useState } from "react";
import toast from "react-hot-toast";
import { api, useFetch } from "@/lib/api";
import type { AppUser, Booking } from "@/lib/types";
import { bdt, fmtDate } from "@/lib/utils";
import { EmptyState, ErrorState, Modal, PageHeader, Spinner, StatusBadge, TableSkeleton } from "@/components/ui";
import { BookingDetailBody } from "@/components/BookingDetailBody";
import { BookingStatusCell } from "@/components/BookingParts";

export default function AdminBookings() {
  const [f, setF] = useState({ search: "", manager: "", status: "", paymentStatus: "", date: "" });
  const [applied, setApplied] = useState(f);
  const qs = new URLSearchParams(Object.entries(applied).filter(([, v]) => v)).toString();
  const { data, loading, error, reload } = useFetch<Booking[]>(`/api/admin/bookings?${qs}`, true);
  const managers = useFetch<AppUser[]>("/api/admin/managers", true);
  const [view, setView] = useState<Booking | null>(null);
  const [flag, setFlag] = useState<Booking | null>(null);
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);

  const saveFlag = async (flagged: boolean) => {
    if (!flag) return;
    setBusy(true);
    try { await api(`/api/admin/bookings/${flag._id}/flag`, { method: "PATCH", auth: true, body: { flagged, note } }); toast.success(flagged ? "Booking flagged for review." : "Flag cleared."); setFlag(null); reload(); }
    catch (e) { toast.error(e instanceof Error ? e.message : "Could not update."); }
    finally { setBusy(false); }
  };

  return (
    <>
      <PageHeader title="All bookings" text="Search, filter and review booking activity across the platform." />
      <form onSubmit={(e) => { e.preventDefault(); setApplied(f); }} className="card mb-5 grid gap-3 p-4 sm:grid-cols-2 lg:grid-cols-6">
        <input className="input lg:col-span-2" placeholder="Search by customer name…" value={f.search} onChange={(e) => setF({ ...f, search: e.target.value })} />
        <select className="input" value={f.manager} onChange={(e) => setF({ ...f, manager: e.target.value })}><option value="">All managers</option>{managers.data?.map((m) => <option key={m._id || m.id} value={(m._id || m.id) as string}>{m.name}</option>)}</select>
        <select className="input" value={f.status} onChange={(e) => setF({ ...f, status: e.target.value })}><option value="">Any status</option>{["pending", "confirmed", "preparation", "in_progress", "completed", "rejected", "cancelled"].map((s) => <option key={s} value={s}>{s.replace("_", " ")}</option>)}</select>
        <select className="input" value={f.paymentStatus} onChange={(e) => setF({ ...f, paymentStatus: e.target.value })}><option value="">Any payment</option>{["unpaid", "pending", "paid", "failed", "refunded"].map((s) => <option key={s}>{s}</option>)}</select>
        <input type="date" className="input" value={f.date} onChange={(e) => setF({ ...f, date: e.target.value })} aria-label="Event date" />
        <div className="flex gap-2 sm:col-span-2 lg:col-span-6"><button className="btn-primary">Apply filters</button><button type="button" className="btn-ghost" onClick={() => { const e = { search: "", manager: "", status: "", paymentStatus: "", date: "" }; setF(e); setApplied(e); }}>Clear</button></div>
      </form>
      {loading ? <TableSkeleton /> : error ? <ErrorState message={error} onRetry={reload} /> : !data?.length ? <EmptyState title="No bookings match these filters" /> : (
        <div className="card overflow-x-auto">
          <table className="w-full min-w-[960px]">
            <thead><tr><th className="th">Customer</th><th className="th">Package</th><th className="th">Manager</th><th className="th">Event date</th><th className="th">Total</th><th className="th">Payment</th><th className="th">Status</th><th className="th" /></tr></thead>
            <tbody className="divide-y divide-mist">
              {data.map((b) => (
                <tr key={b._id} className={b.flagged ? "bg-chili-100/40" : ""}>
                  <td className="td font-semibold">{b.customerName}{b.flagged && <span className="badge ml-2 bg-chili-100 text-chili-600">Flagged</span>}</td>
                  <td className="td">{b.packageName}</td><td className="td">{b.managerName}</td><td className="td">{fmtDate(b.eventDate)}</td><td className="td font-semibold">{bdt(b.totalAmount)}</td>
                  <td className="td"><StatusBadge status={b.paymentStatus} /></td><td className="td"><BookingStatusCell b={b} /></td>
                  <td className="td"><div className="flex justify-end gap-1.5"><button className="btn-outline btn-sm" onClick={() => setView(b)}>Details</button><button className="btn-ghost btn-sm" onClick={() => { setFlag(b); setNote(b.flagNote || ""); }}>Review issue</button></div></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <Modal wide open={!!view} onClose={() => setView(null)} title="Booking details">{view && <BookingDetailBody b={view} />}</Modal>
      <Modal open={!!flag} onClose={() => setFlag(null)} title="Reported or suspicious booking">
        <p className="text-sm text-ink/65">Flag this booking for follow-up if it looks fraudulent or has a reported issue. The note is visible to admins only.</p>
        <textarea className="input mt-3" rows={3} placeholder="Describe the issue…" value={note} onChange={(e) => setNote(e.target.value)} maxLength={400} />
        <div className="mt-4 flex flex-wrap justify-end gap-3">
          {flag?.flagged && <button className="btn-outline" disabled={busy} onClick={() => saveFlag(false)}>Clear flag</button>}
          <button className="btn-danger" disabled={busy || note.trim().length < 3} onClick={() => saveFlag(true)}>{busy && <Spinner className="h-4 w-4" />} Flag booking</button>
        </div>
      </Modal>
    </>
  );
}
