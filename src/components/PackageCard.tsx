import Link from "next/link";
import { Users } from "lucide-react";
import type { CateringPackage } from "@/lib/types";
import { bdt } from "@/lib/utils";
import { Img } from "./ui";

export function PackageCard({ pkg, href }: { pkg: CateringPackage; href?: string }) {
  return (
    <article className="card flex h-full flex-col overflow-hidden transition-shadow hover:shadow-lg">
      <div className="relative h-52 w-full shrink-0">
        <Img src={pkg.image} alt={pkg.name} className="h-full w-full" />
        <span className="badge absolute left-3 top-3 bg-white text-pine-800">{pkg.category}</span>
      </div>
      <div className="flex flex-1 flex-col p-5">
        <h3 className="line-clamp-1 text-lg font-bold text-pine-900">{pkg.name}</h3>
        <p className="mt-1.5 line-clamp-2 min-h-[2.5rem] text-sm text-ink/65">{pkg.description}</p>
        <div className="mt-4 space-y-2 text-sm">
          <div className="leader"><span className="text-ink/60">Price per person</span><span className="font-bold text-pine-900">{bdt(pkg.pricePerPerson)}</span></div>
          <div className="leader"><span className="flex items-center gap-1.5 text-ink/60"><Users className="h-3.5 w-3.5" /> Minimum guests</span><span className="font-semibold">{pkg.minGuests}</span></div>
        </div>
        <Link href={href || `/packages/${pkg._id}`} className="btn-primary mt-5 w-full">View Details</Link>
      </div>
    </article>
  );
}
