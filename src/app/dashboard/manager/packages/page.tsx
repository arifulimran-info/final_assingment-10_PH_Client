"use client";
import { useState } from "react";
import { Eye, Pencil, Plus, Trash2 } from "lucide-react";
import toast from "react-hot-toast";
import { api, useFetch } from "@/lib/api";
import type { CateringPackage } from "@/lib/types";
import { bdt } from "@/lib/utils";
import { ConfirmDialog, EmptyState, ErrorState, Img, Modal, PageHeader, StatusBadge, TableSkeleton } from "@/components/ui";
import { PackageForm } from "@/components/PackageForm";
import { MenuViewer } from "@/components/MenuViewer";

export default function ManagerPackages() {
  const { data, loading, error, reload } = useFetch<CateringPackage[]>("/api/manager/packages", true);
  const [formFor, setFormFor] = useState<CateringPackage | "new" | null>(null);
  const [view, setView] = useState<CateringPackage | null>(null);
  const [del, setDel] = useState<CateringPackage | null>(null);
  const [busy, setBusy] = useState(false);

  const remove = async () => {
    if (!del) return;
    setBusy(true);
    try { const r = await api<{ message?: string }>(`/api/manager/packages/${del._id}`, { method: "DELETE", auth: true }); toast.success(r?.message || "Package deleted."); setDel(null); reload(); }
    catch (e) { toast.error(e instanceof Error ? e.message : "Could not delete."); }
    finally { setBusy(false); }
  };

  return (
    <>
      <PageHeader title="My catering packages" text="Create packages with fixed prices and their menus." action={<button className="btn-primary" onClick={() => setFormFor("new")}><Plus className="h-4 w-4" /> New package</button>} />
      {loading ? <TableSkeleton /> : error ? <ErrorState message={error} onRetry={reload} /> : !data?.length ? <EmptyState title="No packages yet" text="Create your first package to start receiving booking requests." action={<button className="btn-primary" onClick={() => setFormFor("new")}>Create package</button>} /> : (
        <div className="card overflow-x-auto">
          <table className="w-full min-w-[760px]">
            <thead><tr><th className="th">Package</th><th className="th">Category</th><th className="th">Price / person</th><th className="th">Min guests</th><th className="th">Menu items</th><th className="th">Availability</th><th className="th" /></tr></thead>
            <tbody className="divide-y divide-mist">
              {data.map((p) => (
                <tr key={p._id}>
                  <td className="td"><div className="flex items-center gap-3"><div className="h-12 w-16 shrink-0 overflow-hidden rounded"><Img src={p.image} alt={p.name} className="h-full w-full" /></div><span className="font-semibold">{p.name}</span></div></td>
                  <td className="td">{p.category}</td><td className="td font-semibold">{bdt(p.pricePerPerson)}</td><td className="td">{p.minGuests}</td><td className="td">{p.menuItems.length}</td>
                  <td className="td"><StatusBadge status={p.status} /></td>
                  <td className="td"><div className="flex justify-end gap-1">
                    <button className="btn-ghost btn-sm" onClick={() => setView(p)} aria-label="View menu"><Eye className="h-4 w-4" /></button>
                    <button className="btn-ghost btn-sm" onClick={() => setFormFor(p)} aria-label="Edit"><Pencil className="h-4 w-4" /></button>
                    <button className="btn-ghost btn-sm text-chili-600" onClick={() => setDel(p)} aria-label="Delete"><Trash2 className="h-4 w-4" /></button>
                  </div></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <Modal wide open={!!formFor} onClose={() => setFormFor(null)} title={formFor === "new" ? "Create catering package" : "Edit catering package"}>
        {formFor && <PackageForm initial={formFor === "new" ? null : formFor} endpoint={formFor === "new" ? "/api/manager/packages" : `/api/manager/packages/${formFor._id}`} onCancel={() => setFormFor(null)} onSaved={() => { setFormFor(null); reload(); }} />}
      </Modal>
      <Modal open={!!view} onClose={() => setView(null)} title={view ? `${view.name} – menu` : ""} wide>{view && <MenuViewer pkg={view} />}</Modal>
      <ConfirmDialog open={!!del} danger loading={busy} title="Delete this package?" message="Past bookings keep their saved package details. If active bookings exist, the package is hidden instead of removed." confirmLabel="Delete package" onConfirm={remove} onClose={() => setDel(null)} />
    </>
  );
}
