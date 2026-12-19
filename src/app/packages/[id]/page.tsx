"use client";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useState } from "react";
import { Building2, MapPin, Phone, Users } from "lucide-react";
import { useFetch } from "@/lib/api";
import { authClient, getRole } from "@/lib/auth-client";
import type { CateringPackage } from "@/lib/types";
import { bdt } from "@/lib/utils";
import { ErrorState, Img, PageLoader, Skeleton } from "@/components/ui";

export default function PackageDetailsPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const { data: pkg, loading, error, reload } = useFetch<CateringPackage>(`/api/packages/${id}`);
  const { data: session } = authClient.useSession();
  const [active, setActive] = useState(0);

  if (loading) return <div className="container-x py-12"><Skeleton className="h-96 w-full" /></div>;
  if (error || !pkg) return <div className="container-x py-12"><ErrorState message={error || "Package not found"} onRetry={reload} /></div>;

  const gallery = [pkg.image, ...(pkg.images || [])].filter(Boolean);
  const role = session ? getRole(session.user) : null;
  const book = () => {
    if (!session) return router.push(`/login?redirect=/packages/${pkg._id}/book`);
    if (role !== "customer") return router.push("/unauthorized");
    router.push(`/packages/${pkg._id}/book`);
  };

  const grouped = pkg.menuItems.reduce<Record<string, typeof pkg.menuItems>>((acc, m) => {
    (acc[m.category] ||= []).push(m);
    return acc;
  }, {});

  return (
    <div className="container-x py-10">
      <nav className="mb-5 text-sm text-ink/60"><Link href="/packages" className="hover:text-pine-700">Catering services</Link> / <span className="text-ink">{pkg.name}</span></nav>
      <div className="grid gap-10 lg:grid-cols-[1.2fr_1fr]">
        <div>
          <Img src={gallery[active]} alt={pkg.name} className="h-72 w-full rounded-menu sm:h-[26rem]" />
          {gallery.length > 1 && (
            <div className="mt-3 flex gap-2 overflow-x-auto">
              {gallery.map((g, i) => (
                <button key={i} onClick={() => setActive(i)} className={`h-16 w-24 shrink-0 overflow-hidden rounded-menu border-2 ${i === active ? "border-turmeric-500" : "border-transparent"}`} aria-label={`Image ${i + 1}`}>
                  <Img src={g} alt="" className="h-full w-full" />
                </button>
              ))}
            </div>
          )}
        </div>

        <div>
          <span className="badge bg-pine-100 text-pine-700">{pkg.category}</span>
          <h1 className="mt-3 text-3xl font-extrabold text-pine-900 sm:text-4xl">{pkg.name}</h1>
          <p className="mt-3 leading-relaxed text-ink/70">{pkg.description}</p>
          <div className="card mt-6 space-y-3 p-5">
            <div className="leader"><span className="text-ink/60">Price per person</span><span className="text-xl font-bold text-pine-900">{bdt(pkg.pricePerPerson)}</span></div>
            <div className="leader"><span className="flex items-center gap-1.5 text-ink/60"><Users className="h-4 w-4" /> Minimum guests</span><span className="font-semibold">{pkg.minGuests}</span></div>
            <div className="leader"><span className="text-ink/60">Minimum total</span><span className="font-semibold">{bdt(pkg.pricePerPerson * pkg.minGuests)}</span></div>
            <p className="pt-1 text-xs text-ink/55">You pay the full amount only after the event is completed. No advance payment.</p>
          </div>
          <button onClick={book} className="btn-accent mt-5 w-full py-3 text-base">Book This Package</button>
          {pkg.manager && (
            <div className="card mt-6 flex gap-4 p-5">
              <div className="h-14 w-14 shrink-0 overflow-hidden rounded-menu"><Img src={pkg.manager.businessImage} alt={pkg.manager.businessName || "Caterer"} className="h-full w-full" /></div>
              <div className="min-w-0 text-sm">
                <p className="flex items-center gap-1.5 font-bold text-pine-900"><Building2 className="h-4 w-4" /> {pkg.manager.businessName || pkg.manager.name}</p>
                {pkg.manager.description && <p className="mt-1 line-clamp-2 text-ink/65">{pkg.manager.description}</p>}
                {pkg.manager.address && <p className="mt-1 flex items-center gap-1.5 text-ink/60"><MapPin className="h-3.5 w-3.5" /> {pkg.manager.address}</p>}
                {pkg.manager.phone && <p className="mt-0.5 flex items-center gap-1.5 text-ink/60"><Phone className="h-3.5 w-3.5" /> {pkg.manager.phone}</p>}
              </div>
            </div>
          )}
        </div>
      </div>

      <section className="mt-14">
        <h2 className="text-2xl font-bold text-pine-900">What’s included in the menu</h2>
        <p className="mt-1 text-sm text-ink/60">{pkg.menuItems.length} items in this package</p>
        <div className="mt-6 space-y-8">
          {Object.entries(grouped).map(([cat, items]) => (
            <div key={cat}>
              <h3 className="mb-3 border-b border-mist pb-2 text-lg font-bold text-pine-700">{cat}</h3>
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {items.map((m) => (
                  <div key={m.id} className="card flex h-full gap-3 p-3">
                    <div className="h-20 w-20 shrink-0 overflow-hidden rounded-menu"><Img src={m.image} alt={m.name} className="h-full w-full" /></div>
                    <div className="min-w-0"><p className="font-semibold">{m.name}</p><p className="mt-0.5 line-clamp-3 text-xs text-ink/60">{m.description}</p></div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>

      {pkg.additionalInfo && (
        <section className="mt-12 rounded-menu bg-pine-50 p-6">
          <h2 className="text-xl font-bold text-pine-900">Additional information</h2>
          <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-ink/70">{pkg.additionalInfo}</p>
        </section>
      )}
    </div>
  );
}
