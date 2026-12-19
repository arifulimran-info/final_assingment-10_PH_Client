import type { CateringPackage } from "@/lib/types";
import { bdt } from "@/lib/utils";
import { Img } from "./ui";

export function MenuViewer({ pkg }: { pkg: CateringPackage }) {
  const grouped = pkg.menuItems.reduce<Record<string, typeof pkg.menuItems>>((a, m) => { (a[m.category] ||= []).push(m); return a; }, {});
  return (
    <div className="space-y-5">
      <p className="text-sm text-ink/65">{pkg.description}</p>
      <div className="leader text-sm"><span className="text-ink/60">Price per person</span><span className="font-bold">{bdt(pkg.pricePerPerson)}</span></div>
      {Object.entries(grouped).map(([cat, items]) => (
        <div key={cat}>
          <h4 className="mb-2 font-bold text-pine-700">{cat}</h4>
          <div className="grid gap-3 sm:grid-cols-2">
            {items.map((m) => (
              <div key={m.id} className="flex gap-3 rounded-menu border border-mist p-2.5">
                <div className="h-14 w-14 shrink-0 overflow-hidden rounded"><Img src={m.image} alt={m.name} className="h-full w-full" /></div>
                <div className="min-w-0"><p className="text-sm font-semibold">{m.name}</p><p className="line-clamp-2 text-xs text-ink/60">{m.description}</p></div>
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}
