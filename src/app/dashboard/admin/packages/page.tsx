"use client";
import { useState } from "react";
import { Eye, Pencil, Trash2 } from "lucide-react";
import toast from "react-hot-toast";
import { api, useFetch } from "@/lib/api";
import type { Category, CateringPackage } from "@/lib/types";
import { bdt } from "@/lib/utils";
import { ConfirmDialog, EmptyState, ErrorState, Img, Modal, PageHeader, StatusBadge, TableSkeleton } from "@/components/ui";
import { PackageForm } from "@/components/PackageForm";
import { MenuViewer } from "@/components/MenuViewer";

export default function AdminPackages() {
  const [q, setQ] = useState("");
  const [applied, setApplied] = useState("");
  const [category, setCategory] = useState("");
  const { data, loading, error, reload } = useFetch<CateringPackage[]>(`/api/admin/packages?search=${encodeURIComponent(applied)}&category=${encodeURIComponent(category)}`, true);
  const cats = useFetch<Category[]>("/api/categories");
  const [edit, setEdit] = useState<CateringPackage | null>(null);
  const [view, setView] = useState<CateringPackage | null>(null);
  const [del, setDel] = useState<CateringPackage | null>(null);
  const [busy, setBusy] = useState(false);

  const remove = async () => {
    if (!del) return;
    setBusy(true);
    try { await api(`/api/admin/packages/${del._id}`, { method: "DELETE", auth: true }); toast.success("Package removed."); setDel(null); reload(); }
    catch (e) { toast.error(e instanceof Error ? e.message : "Could not remove."); }
    finally { setBusy(false); }
  };
  const toggleVis = async (p: CateringPackage) => {
    try { await api(`/api/admin/packages/${p._id}/visibility`, { method: "PATCH", auth: true, body: { status: p.status === "published" ? "hidden" : "published" } }); toast.success("Visibility updated."); reload(); }
    catch (e) { toast.error(e instanceof Error ? e.message : "Could not update."); }
  };

  return (
    <>
      <PageHeader title="All catering packages" text="Review, edit, hide or remove packages across the platform." />
      <form onSubmit={(e) => { e.preventDefault(); setApplied(q); }} className="mb-5 flex flex-wrap gap-3">
        <input className="input max-w-xs" placeholder="Search by package name…" value={q} onChange={(e) => setQ(e.target.value)} />
        <select className="input max-w-xs" value={category} onChange={(e) => setCategory(e.target.value)}><option value="">All categories</option>{cats.data?.map((c) => <option key={c._id}>{c.name}</option>)}</select>
        <button className="btn-primary">Search</button>
      </form>
      {loading ? <TableSkeleton /> : error ? <ErrorState message={error} onRetry={reload} /> : !data?.length ? <EmptyState title="No packages found" /> : (
        <div className="card overflow-x-auto">
          <table className="w-full min-w-[860px]">
            <thead><tr><th className="th">Package</th><th className="th">Manager</th><th className="th">Category</th><th className="th">Price / person</th><th className="th">Visibility</th><th className="th" /></tr></thead>
            <tbody className="divide-y divide-mist">
              {data.map((p) => (
                <tr key={p._id}>
                  <td className="td"><div className="flex items-center gap-3"><div className="h-12 w-16 shrink-0 overflow-hidden rounded"><Img src={p.image} alt={p.name} className="h-full w-full" /></div><span className="font-semibold">{p.name}</span></div></td>
                  <td className="td">{p.manager?.businessName || p.manager?.name || "—"}</td><td className="td">{p.category}</td><td className="td font-semibold">{bdt(p.pricePerPerson)}</td>
                  <td className="td"><button onClick={() => toggleVis(p)} title="Toggle visibility"><StatusBadge status={p.status} /></button></td>
                  <td className="td"><div className="flex justify-end gap-1">
                    <button className="btn-ghost btn-sm" onClick={() => setView(p)} aria-label="View"><Eye className="h-4 w-4" /></button>
                    <button className="btn-ghost btn-sm" onClick={() => setEdit(p)} aria-label="Edit"><Pencil className="h-4 w-4" /></button>
                    <button className="btn-ghost btn-sm text-chili-600" onClick={() => setDel(p)} aria-label="Remove"><Trash2 className="h-4 w-4" /></button>
                  </div></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <Modal wide open={!!edit} onClose={() => setEdit(null)} title="Update package">{edit && <PackageForm isAdmin initial={edit} endpoint={`/api/admin/packages/${edit._id}`} onCancel={() => setEdit(null)} onSaved={() => { setEdit(null); reload(); }} />}</Modal>
      <Modal wide open={!!view} onClose={() => setView(null)} title={view?.name || ""}>{view && <MenuViewer pkg={view} />}</Modal>
      <ConfirmDialog open={!!del} danger loading={busy} title="Remove this package?" message="Use this for inappropriate or misleading packages. Existing booking records stay intact." confirmLabel="Remove package" onConfirm={remove} onClose={() => setDel(null)} />
    </>
  );
}
