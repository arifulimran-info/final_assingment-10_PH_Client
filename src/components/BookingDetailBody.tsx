import type { Booking } from "@/lib/types";
import { bdt, fmtDate } from "@/lib/utils";
import { BookingProgress } from "./BookingParts";
import { StatusBadge } from "./ui";

export function BookingDetailBody({ b }: { b: Booking }) {
  const grouped = (b.menuItems || []).reduce<Record<string, NonNullable<Booking["menuItems"]>>>((a, m) => { (a[m.category] ||= []).push(m); return a; }, {});
  return (
    <div className="space-y-5">
      <BookingProgress status={b.status} />
      <dl className="grid gap-x-8 gap-y-3 text-sm sm:grid-cols-2">
        <div><dt className="text-ink/55">Customer</dt><dd className="font-semibold">{b.customerName}{b.customerEmail ? ` (${b.customerEmail})` : ""}</dd></div>
        <div><dt className="text-ink/55">Package</dt><dd className="font-semibold">{b.packageName}</dd></div>
        <div><dt className="text-ink/55">Event type</dt><dd className="font-semibold">{b.eventType}</dd></div>
        <div><dt className="text-ink/55">Event date</dt><dd className="font-semibold">{fmtDate(b.eventDate)}</dd></div>
        <div><dt className="text-ink/55">Location</dt><dd className="font-semibold">{b.location}</dd></div>
        <div><dt className="text-ink/55">Guests</dt><dd className="font-semibold">{b.guestCount}</dd></div>
        <div><dt className="text-ink/55">Price per person (fixed)</dt><dd className="font-semibold">{bdt(b.pricePerPerson)}</dd></div>
        <div><dt className="text-ink/55">Total amount</dt><dd className="font-bold text-pine-900">{bdt(b.totalAmount)}</dd></div>
        <div><dt className="text-ink/55">Booking status</dt><dd><StatusBadge status={b.status} /></dd></div>
        <div><dt className="text-ink/55">Payment status</dt><dd><StatusBadge status={b.paymentStatus} /></dd></div>
        <div className="sm:col-span-2"><dt className="text-ink/55">Special instructions</dt><dd className="font-semibold">{b.specialInstructions || "None"}</dd></div>
      </dl>
      {Object.keys(grouped).length > 0 && (
        <div>
          <h4 className="mb-2 font-bold text-pine-900">Included menu</h4>
          <div className="grid gap-3 sm:grid-cols-2">{Object.entries(grouped).map(([c, items]) => <div key={c}><p className="text-sm font-semibold text-pine-700">{c}</p><ul className="list-inside list-disc text-sm text-ink/75">{items.map((m) => <li key={m.id}>{m.name}</li>)}</ul></div>)}</div>
        </div>
      )}
    </div>
  );
}
