"use client";
import { useState } from "react";
import { Pencil, Plus, Trash2 } from "lucide-react";
import toast from "react-hot-toast";
import { api, useFetch } from "@/lib/api";
import type { Category } from "@/lib/types";
import { ConfirmDialog, EmptyState, ErrorState, Field, Img, Modal, PageHeader, Spinner, TableSkeleton } from "@/components/ui";

export default function AdminCategories() {
  const { data, loading, error, reload } = useFetch<Category[]>("/api/categories");
  const [form, setForm] = useState<Category | "new" | null>(null);
  const [f, setF] = useState({ name: "", description: "", image: "" });
  const [errs, setErrs] = useState<Record<string, string>>({});
  const [del, setDel] = useState<Category | null>(null);
  const [busy, setBusy] = useState(false);

  const open = (c: Category | "new") => { setForm(c); setErrs({}); setF(c === "new" ? { name: "", description: "", image: "" } : { name: c.name, description: c.description, image: c.image }); };

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    const er: Record<string, string> = {};
    if (f.name.trim().length < 3) er.name = "Name needs at least 3 characters.";
    if (f.description.trim().length < 10) er.description = "Add a short description.";
    if (!/^https?:\/\/\S+$/.test(f.image)) er.image = "Enter a valid image URL.";
    setErrs(er);
    if (Object.keys(er).length) return;
    setBusy(true);
    try {
      if (form === "new") await api("/api/admin/categories", { method: "POST", auth: true, body: f });
      else if (form) await api(`/api/admin/categories/${form._id}`, { method: "PUT", auth: true, body: f });
      toast.success("Category saved."); setForm(null); reload();
    } catch (er2) { toast.error(er2 instanceof Error ? er2.message : "Could not save."); }
    finally { setBusy(false); }
  };

  const remove = async () => {
    if (!del) return;
    setBusy(true);
    try { await api(`/api/admin/categories/${del._id}`, { method: "DELETE", auth: true }); toast.success("Category deleted."); setDel(null); reload(); }
    catch (e) { toast.error(e instanceof Error ? e.message : "Could not delete."); }
    finally { setBusy(false); }
  };

  return (
    <>
      <PageHeader title="Catering categories" action={<button className="btn-primary" onClick={() => open("new")}><Plus className="h-4 w-4" /> New category</button>} />
      {loading ? <TableSkeleton /> : error ? <ErrorState message={error} onRetry={reload} /> : !data?.length ? <EmptyState title="No categories yet" action={<button className="btn-primary" onClick={() => open("new")}>Add category</button>} /> : (
        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
          {data.map((c) => (
            <div key={c._id} className="card flex h-full flex-col overflow-hidden">
              <div className="h-36 w-full shrink-0"><Img src={c.image} alt={c.name} className="h-full w-full" /></div>
              <div className="flex-1 p-4"><h3 className="font-bold text-pine-900">{c.name}</h3><p className="mt-1 line-clamp-2 text-sm text-ink/60">{c.description}</p></div>
              <div className="flex gap-2 border-t border-mist p-3"><button className="btn-outline btn-sm flex-1" onClick={() => open(c)}><Pencil className="h-3.5 w-3.5" /> Edit</button><button className="btn-ghost btn-sm text-chili-600" onClick={() => setDel(c)} aria-label="Delete"><Trash2 className="h-4 w-4" /></button></div>
            </div>
          ))}
        </div>
      )}
      <Modal open={!!form} onClose={() => setForm(null)} title={form === "new" ? "New category" : "Edit category"}>
        <form onSubmit={save} className="space-y-4" noValidate>
          <Field label="Name" error={errs.name}><input className="input" value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} /></Field>
          <Field label="Description" error={errs.description}><textarea rows={3} className="input" value={f.description} onChange={(e) => setF({ ...f, description: e.target.value })} /></Field>
          <Field label="Image URL" error={errs.image}><input className="input" value={f.image} onChange={(e) => setF({ ...f, image: e.target.value })} /></Field>
          <div className="flex justify-end gap-3"><button type="button" className="btn-ghost" onClick={() => setForm(null)}>Cancel</button><button className="btn-primary" disabled={busy}>{busy && <Spinner className="h-4 w-4" />} Save category</button></div>
        </form>
      </Modal>
      <ConfirmDialog open={!!del} danger loading={busy} title="Delete this category?" message="Packages already using this category keep their saved category name." confirmLabel="Delete" onConfirm={remove} onClose={() => setDel(null)} />
    </>
  );
}
