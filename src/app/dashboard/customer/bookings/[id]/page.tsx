"use client";
import Link from "next/link";
import { Suspense, useEffect, useRef, useState } from "react";
import { useParams, useSearchParams, useRouter } from "next/navigation";
import { Star } from "lucide-react";
import toast from "react-hot-toast";
import { api, useFetch } from "@/lib/api";
import type { Booking } from "@/lib/types";
import { bdt, fmtDate } from "@/lib/utils";
import { ConfirmDialog, ErrorState, Img, Modal, PageHeader, PageLoader, Spinner, StatusBadge } from "@/components/ui";
import { BookingProgress, isAwaitingPayment } from "@/components/BookingParts";

function Detail() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const sessionId = useSearchParams().get("session_id");
  const { data: b, loading, error, reload } = useFetch<Booking>(`/api/bookings/${id}`, true);
  const [cancelOpen, setCancelOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [paying, setPaying] = useState(false);
  const [verifying, setVerifying] = useState(false);
  const [reviewOpen, setReviewOpen] = useState(false);
  const verified = useRef(false);

  // Returning from the payment gateway: verify on the backend before anything is marked Paid.
  useEffect(() => {
    if (!sessionId || verified.current) return;
    verified.current = true;
    setVerifying(true);
    api<{ status: string }>("/api/payments/verify", { method: "POST", auth: true, body: { sessionId, bookingId: id } })
      .then((r) => (r.status === "paid" ? toast.success("Payment successful. Thank you!") : toast.error("Payment was not completed.")))
      .catch((e) => toast.error(e instanceof Error ? e.message : "Could not verify the payment."))
      .finally(() => { setVerifying(false); router.replace(`/dashboard/customer/bookings/${id}`); reload(); });
  }, [sessionId, id, router, reload]);

  if (loading || verifying) return <PageLoader label={verifying ? "Verifying your payment…" : "Loading booking…"} />;
  if (error || !b) return <ErrorState message={error || "Booking not found"} onRetry={reload} />;

  const cancel = async () => {
    setBusy(true);
    try { await api(`/api/bookings/${b._id}/cancel`, { method: "PATCH", auth: true }); toast.success("Booking request cancelled."); setCancelOpen(false); reload(); }
    catch (e) { toast.error(e instanceof Error ? e.message : "Could not cancel."); }
    finally { setBusy(false); }
  };

  const pay = async () => {
    setPaying(true);
    try {
      const r = await api<{ url: string }>("/api/payments/checkout", { method: "POST", auth: true, body: { bookingId: b._id } });
      window.location.href = r.url;
    } catch (e) { toast.error(e instanceof Error ? e.message : "Could not start payment."); setPaying(false); }
  };

  const grouped = (b.menuItems || []).reduce<Record<string, NonNullable<Booking["menuItems"]>>>((a, m) => { (a[m.category] ||= []).push(m); return a; }, {});

  return (
    <>
      <PageHeader title="Booking details" action={<Link href="/dashboard/customer/bookings" className="btn-ghost">← All bookings</Link>} />
      <div className="grid gap-6 xl:grid-cols-[1.6fr_1fr]">
        <div className="space-y-6">
          <div className="card p-5">
            <div className="flex flex-wrap items-center gap-4">
              <div className="h-20 w-28 shrink-0 overflow-hidden rounded-menu"><Img src={b.packageImage} alt={b.packageName} className="h-full w-full" /></div>
              <div><h2 className="text-xl font-bold text-pine-900">{b.packageName}</h2><p className="text-sm text-ink/60">{b.category} · Caterer: {b.managerName || "—"}</p></div>
              <div className="ml-auto flex gap-2"><StatusBadge status={b.status} /><StatusBadge status={b.paymentStatus} /></div>
            </div>
            <div className="mt-6"><BookingProgress status={b.status} /></div>
          </div>

          <div className="card p-5">
            <h3 className="mb-3 font-bold text-pine-900">Event information</h3>
            <dl className="grid gap-x-8 gap-y-3 text-sm sm:grid-cols-2">
              <div><dt className="text-ink/55">Event type</dt><dd className="font-semibold">{b.eventType}</dd></div>
              <div><dt className="text-ink/55">Event date</dt><dd className="font-semibold">{fmtDate(b.eventDate)}</dd></div>
              <div><dt className="text-ink/55">Location</dt><dd className="font-semibold">{b.location}</dd></div>
              <div><dt className="text-ink/55">Number of guests</dt><dd className="font-semibold">{b.guestCount}</dd></div>
              <div className="sm:col-span-2"><dt className="text-ink/55">Special instructions</dt><dd className="font-semibold">{b.specialInstructions || "None"}</dd></div>
            </dl>
          </div>

          <div className="card p-5">
            <h3 className="mb-3 font-bold text-pine-900">Included menu items</h3>
            {Object.keys(grouped).length === 0 ? <p className="text-sm text-ink/60">No menu items recorded.</p> : Object.entries(grouped).map(([cat, items]) => (
              <div key={cat} className="mb-3"><p className="text-sm font-semibold text-pine-700">{cat}</p><ul className="mt-1 list-inside list-disc text-sm text-ink/75">{items.map((m) => <li key={m.id}>{m.name}</li>)}</ul></div>
            ))}
          </div>
        </div>

        <div className="space-y-6">
          <div className="card space-y-3 p-5">
            <h3 className="font-bold text-pine-900">Price summary</h3>
            <div className="leader text-sm"><span className="text-ink/60">Price per person</span><span className="font-semibold">{bdt(b.pricePerPerson)}</span></div>
            <div className="leader text-sm"><span className="text-ink/60">Guests</span><span className="font-semibold">{b.guestCount}</span></div>
            <div className="leader border-t border-mist pt-3"><span className="font-semibold">Total amount</span><span className="text-xl font-bold text-pine-900">{bdt(b.totalAmount)}</span></div>
            {b.transaction && (
              <div className="rounded-menu bg-pine-50 p-3 text-xs"><p className="font-semibold">Payment information</p><p className="mt-1 font-mono">{b.transaction.transactionId}</p><p>{bdt(b.transaction.amount)} · {b.transaction.method} · {b.transaction.status}</p></div>
            )}
          </div>

          <div className="card space-y-3 p-5">
            <h3 className="font-bold text-pine-900">Actions</h3>
            {b.status === "pending" && <button className="btn-danger w-full" onClick={() => setCancelOpen(true)}>Cancel request</button>}
            {isAwaitingPayment(b) && (
              <>
                <p className="text-sm text-ink/65">The caterer marked your event as completed. Pay the full amount in one payment.</p>
                <button className="btn-accent w-full py-3" onClick={pay} disabled={paying}>{paying && <Spinner className="h-4 w-4" />} Pay {bdt(b.totalAmount)} now</button>
              </>
            )}
            {b.status === "completed" && b.paymentStatus === "paid" && !b.reviewed && <button className="btn-primary w-full" onClick={() => setReviewOpen(true)}>Write a review</button>}
            {b.reviewed && <p className="text-sm text-pine-700">Thanks, your review was submitted.</p>}
            {!["pending"].includes(b.status) && !isAwaitingPayment(b) && !(b.status === "completed" && b.paymentStatus === "paid") && <p className="text-sm text-ink/60">{b.status === "confirmed" || b.status === "preparation" || b.status === "in_progress" ? "No payment is needed until the event is completed." : "No actions available."}</p>}
          </div>
        </div>
      </div>

      <ConfirmDialog open={cancelOpen} title="Cancel this booking request?" message="The caterer will no longer see this request. This can’t be undone." confirmLabel="Cancel request" danger loading={busy} onConfirm={cancel} onClose={() => setCancelOpen(false)} />
      <ReviewModal open={reviewOpen} bookingId={b._id} onClose={() => setReviewOpen(false)} onDone={reload} />
    </>
  );
}

function ReviewModal({ open, bookingId, onClose, onDone }: { open: boolean; bookingId: string; onClose: () => void; onDone: () => void }) {
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [busy, setBusy] = useState(false);
  const submit = async () => {
    if (comment.trim().length < 10) return toast.error("Write at least 10 characters.");
    setBusy(true);
    try { await api("/api/reviews", { method: "POST", auth: true, body: { bookingId, rating, comment: comment.trim() } }); toast.success("Review submitted."); onClose(); onDone(); }
    catch (e) { toast.error(e instanceof Error ? e.message : "Could not submit review."); }
    finally { setBusy(false); }
  };
  return (
    <Modal open={open} onClose={onClose} title="Review this catering service">
      <div className="flex gap-1">{[1, 2, 3, 4, 5].map((n) => <button key={n} onClick={() => setRating(n)} aria-label={`${n} stars`}><Star className={`h-7 w-7 ${n <= rating ? "fill-turmeric-500 text-turmeric-500" : "text-ink/25"}`} /></button>)}</div>
      <textarea className="input mt-4" rows={4} placeholder="How was the food and service?" value={comment} onChange={(e) => setComment(e.target.value)} maxLength={500} />
      <div className="mt-4 flex justify-end gap-3"><button className="btn-ghost" onClick={onClose}>Cancel</button><button className="btn-primary" onClick={submit} disabled={busy}>{busy && <Spinner className="h-4 w-4" />} Submit review</button></div>
    </Modal>
  );
}

export default function CustomerBookingDetail() {
  return <Suspense fallback={<PageLoader />}><Detail /></Suspense>;
}
