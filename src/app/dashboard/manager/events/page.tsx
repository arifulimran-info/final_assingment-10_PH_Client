"use client";
import { useState } from "react";
import toast from "react-hot-toast";
import { api, useFetch } from "@/lib/api";
import type { Booking } from "@/lib/types";
import { bdt, cn, fmtDate } from "@/lib/utils";
import { ConfirmDialog, EmptyState, ErrorState, Modal, PageHeader, StatusBadge, TableSkeleton } from "@/components/ui";
import { BookingDetailBody } from "@/components/BookingDetailBody";
import { BookingProgress, BookingStatusCell } from "@/components/BookingParts";

const NEXT: Record<string, { to: string; label: string }> = {
  confirmed: { to: "preparation", label: "Start preparation" },
  preparation: { to: "in_progress", label: "Start service" },
  in_progress: { to: "completed", label: "Mark as completed" },
};

const TABS = ["upcoming", "ongoing", "completed"] as const;

export default function ManagerEvents() {
  const { data, loading, error, reload } = useFetch<Booking[]>("/api/manager/events", true);
  const [tab, setTab] = useState<(typeof TABS)[number]>("upcoming");
  const [view, setView] = useState<Booking | null>(null);
  const [step, setStep] = useState<Booking | null>(null);
  const [busy, setBusy] = useState(false);

  const rows = (data || []).filter((b) => (tab === "upcoming" ? ["confirmed", "preparation"].includes(b.status) : tab === "ongoing" ? b.status === "in_progress" : b.status === "completed"));

  const advance = async () => {
    if (!step) return;
    const next = NEXT[step.status];
    setBusy(true);
    try {
      await api(`/api/manager/bookings/${step._id}/progress`, { method: "PATCH", auth: true, body: { status: next.to } });
      toast.success(next.to === "completed" ? "Event completed. The customer can now pay." : "Event progress updated.");
      setStep(null); reload();
    } catch (e) { toast.error(e instanceof Error ? e.message : "Could not update progress."); }
    finally { setBusy(false); }
  };

  return (
    <>
      <PageHeader title="Confirmed events" text="Move each event through Preparation, In Progress and Completed. Completing an event unlocks customer payment." />
      <div className="mb-5 inline-flex rounded-menu border border-mist bg-white p-1">
        {TABS.map((t) => <button key={t} onClick={() => setTab(t)} className={cn("rounded px-4 py-1.5 text-sm font-semibold capitalize", tab === t ? "bg-pine-800 text-white" : "text-ink/70 hover:bg-mist")}>{t}</button>)}
      </div>
      {loading ? <TableSkeleton /> : error ? <ErrorState message={error} onRetry={reload} /> : !rows.length ? <EmptyState title={`No ${tab} events`} /> : (
        <div className="card overflow-x-auto">
          <table className="w-full min-w-[900px]">
            <thead><tr><th className="th">Customer</th><th className="th">Package</th><th className="th">Date</th><th className="th">Location</th><th className="th">Guests</th><th className="th">Total</th><th className="th">Stage</th><th className="th" /></tr></thead>
            <tbody className="divide-y divide-mist">
              {rows.map((b) => (
                <tr key={b._id}>
                  <td className="td font-semibold">{b.customerName}</td><td className="td">{b.packageName}</td><td className="td">{fmtDate(b.eventDate)}</td>
                  <td className="td max-w-[180px] truncate" title={b.location}>{b.location}</td><td className="td">{b.guestCount}</td><td className="td font-semibold">{bdt(b.totalAmount)}</td>
                  <td className="td"><BookingStatusCell b={b} /></td>
                  <td className="td"><div className="flex justify-end gap-1.5">
                    <button className="btn-outline btn-sm" onClick={() => setView(b)}>Details</button>
                    {NEXT[b.status] && <button className="btn-primary btn-sm" onClick={() => setStep(b)}>{NEXT[b.status].label}</button>}
                  </div></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <Modal wide open={!!view} onClose={() => setView(null)} title="Event details">{view && <BookingDetailBody b={view} />}</Modal>
      <ConfirmDialog open={!!step} loading={busy} title={step ? NEXT[step.status]?.label : ""} confirmLabel="Confirm"
        message={step?.status === "in_progress" ? "Mark this catering service as delivered? The customer will be asked to pay the full amount." : "Update this event’s progress? The customer will see the new stage."}
        onConfirm={advance} onClose={() => setStep(null)} />
    </>
  );
}
