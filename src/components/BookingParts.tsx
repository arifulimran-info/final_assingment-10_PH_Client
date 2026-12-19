"use client";
import Link from "next/link";
import type { Booking } from "@/lib/types";
import { bdt, fmtDate } from "@/lib/utils";
import { StatusBadge } from "./ui";

export function isAwaitingPayment(b: Booking) {
  return b.status === "completed" && b.paymentStatus !== "paid";
}

export function BookingStatusCell({ b }: { b: Booking }) {
  return <div className="flex flex-wrap items-center gap-1.5"><StatusBadge status={b.status} />{isAwaitingPayment(b) && <span className="badge bg-turmeric-100 text-turmeric-700">Awaiting Payment</span>}</div>;
}

export function BookingProgress({ status }: { status: Booking["status"] }) {
  const steps = [
    { key: "pending", label: "Requested" },
    { key: "confirmed", label: "Confirmed" },
    { key: "preparation", label: "Preparation" },
    { key: "in_progress", label: "In Progress" },
    { key: "completed", label: "Completed" },
  ];
  if (status === "rejected" || status === "cancelled") return <p className="text-sm text-ink/60">This booking was <b>{status}</b>.</p>;
  const idx = steps.findIndex((s) => s.key === status);
  return (
    <ol className="flex flex-wrap gap-y-3">
      {steps.map((s, i) => (
        <li key={s.key} className="flex min-w-[5.5rem] flex-1 flex-col items-center text-center">
          <span className={`flex h-8 w-8 items-center justify-center rounded-full text-xs font-bold ${i <= idx ? "bg-pine-800 text-white" : "bg-mist text-ink/50"}`}>{i + 1}</span>
          <span className={`mt-1.5 text-xs ${i <= idx ? "font-semibold text-pine-800" : "text-ink/50"}`}>{s.label}</span>
        </li>
      ))}
    </ol>
  );
}

export function BookingsTable({ rows, detailBase }: { rows: Booking[]; detailBase: string }) {
  return (
    <div className="card overflow-x-auto">
      <table className="w-full min-w-[720px]">
        <thead><tr><th className="th">Package</th><th className="th">Event date</th><th className="th">Guests</th><th className="th">Total</th><th className="th">Payment</th><th className="th">Status</th><th className="th" /></tr></thead>
        <tbody className="divide-y divide-mist">
          {rows.map((b) => (
            <tr key={b._id} className="hover:bg-pine-50/50">
              <td className="td font-semibold">{b.packageName}</td>
              <td className="td">{fmtDate(b.eventDate)}</td>
              <td className="td">{b.guestCount}</td>
              <td className="td font-semibold">{bdt(b.totalAmount)}</td>
              <td className="td"><StatusBadge status={b.paymentStatus} /></td>
              <td className="td"><BookingStatusCell b={b} /></td>
              <td className="td text-right"><Link href={`${detailBase}/${b._id}`} className="btn-outline btn-sm">View</Link></td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
