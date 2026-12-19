"use client";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { api, useFetch } from "@/lib/api";
import { authClient, getRole } from "@/lib/auth-client";
import type { Booking, CateringPackage } from "@/lib/types";
import { EVENT_TYPES, bdt } from "@/lib/utils";
import { ErrorState, Field, Img, PageLoader, Spinner } from "@/components/ui";

export default function BookPackagePage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();
  const { data: pkg, loading, error, reload } = useFetch<CateringPackage>(`/api/packages/${id}`);
  const [f, setF] = useState({ eventType: EVENT_TYPES[0], eventDate: "", location: "", guestCount: "", specialInstructions: "" });
  const [errs, setErrs] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (isPending) return;
    if (!session) router.replace(`/login?redirect=/packages/${id}/book`);
    else if (getRole(session.user) !== "customer") router.replace("/unauthorized");
  }, [session, isPending, id, router]);

  useEffect(() => { if (pkg && !f.guestCount) setF((s) => ({ ...s, guestCount: String(pkg.minGuests) })); }, [pkg]); // eslint-disable-line

  if (isPending || loading || !session) return <PageLoader />;
  if (error || !pkg) return <div className="container-x py-12"><ErrorState message={error || "Package not found"} onRetry={reload} /></div>;

  const tomorrow = new Date(Date.now() + 86400000).toISOString().slice(0, 10);
  const guests = Number(f.guestCount) || 0;
  const estimate = guests * pkg.pricePerPerson;
  const set = (k: string, v: string) => setF((s) => ({ ...s, [k]: v }));

  const validate = () => {
    const e: Record<string, string> = {};
    if (!f.eventDate) e.eventDate = "Choose the event date.";
    else if (f.eventDate < tomorrow) e.eventDate = "Event date must be in the future.";
    if (f.location.trim().length < 5) e.location = "Enter the full event location.";
    if (!Number.isInteger(guests) || guests < pkg.minGuests) e.guestCount = `This package needs at least ${pkg.minGuests} guests.`;
    setErrs(e);
    return !Object.keys(e).length;
  };

  const submit = async (ev: React.FormEvent) => {
    ev.preventDefault();
    if (!validate()) return;
    setSaving(true);
    try {
      const b = await api<Booking>("/api/bookings", { method: "POST", auth: true, body: { packageId: pkg._id, eventType: f.eventType, eventDate: f.eventDate, location: f.location.trim(), guestCount: guests, specialInstructions: f.specialInstructions.trim() } });
      toast.success("Booking request sent. The caterer will review it soon.");
      router.push(`/dashboard/customer/bookings/${b._id}`);
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Could not submit your booking.");
    } finally { setSaving(false); }
  };

  return (
    <div className="container-x py-10">
      <h1 className="text-3xl font-extrabold text-pine-900">Request this booking</h1>
      <p className="mt-1 text-ink/60">No payment now. You pay after the catering is completed.</p>
      <div className="mt-8 grid gap-8 lg:grid-cols-[1.4fr_1fr]">
        <form onSubmit={submit} className="card space-y-5 p-6" noValidate>
          <Field label="Event type">
            <select className="input" value={f.eventType} onChange={(e) => set("eventType", e.target.value)}>{EVENT_TYPES.map((t) => <option key={t}>{t}</option>)}</select>
          </Field>
          <div className="grid gap-5 sm:grid-cols-2">
            <Field label="Event date" error={errs.eventDate}><input type="date" min={tomorrow} className="input" value={f.eventDate} onChange={(e) => set("eventDate", e.target.value)} /></Field>
            <Field label={`Number of guests (min ${pkg.minGuests})`} error={errs.guestCount}><input type="number" min={pkg.minGuests} className="input" value={f.guestCount} onChange={(e) => set("guestCount", e.target.value)} /></Field>
          </div>
          <Field label="Event location" error={errs.location}><input className="input" placeholder="Venue name and full address" value={f.location} onChange={(e) => set("location", e.target.value)} /></Field>
          <Field label="Special requirements (optional)"><textarea rows={4} maxLength={600} className="input" placeholder="Allergies, serving time, setup needs…" value={f.specialInstructions} onChange={(e) => set("specialInstructions", e.target.value)} /></Field>
          <div className="flex gap-3">
            <button className="btn-primary" disabled={saving}>{saving && <Spinner className="h-4 w-4" />} Send booking request</button>
            <Link href={`/packages/${pkg._id}`} className="btn-ghost">Back</Link>
          </div>
        </form>

        <aside className="card h-fit overflow-hidden">
          <Img src={pkg.image} alt={pkg.name} className="h-40 w-full" />
          <div className="space-y-3 p-5">
            <h2 className="text-lg font-bold">{pkg.name}</h2>
            <div className="leader text-sm"><span className="text-ink/60">Price per person</span><span className="font-semibold">{bdt(pkg.pricePerPerson)}</span></div>
            <div className="leader text-sm"><span className="text-ink/60">Guests</span><span className="font-semibold">{guests || "—"}</span></div>
            <div className="leader border-t border-mist pt-3"><span className="font-semibold">Estimated total</span><span className="text-xl font-bold text-pine-900">{bdt(estimate)}</span></div>
            <p className="text-xs text-ink/55">The final amount is calculated on our server from the package price and your guest count.</p>
          </div>
        </aside>
      </div>
    </div>
  );
}
