"use client";
import { useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import toast from "react-hot-toast";
import { api, useFetch } from "@/lib/api";
import type { Category, CateringPackage, MenuItem } from "@/lib/types";
import { FOOD_CATEGORIES } from "@/lib/utils";
import { Field, Spinner } from "./ui";

const uid = () => Math.random().toString(36).slice(2, 10);
const blankItem = (): MenuItem => ({ id: uid(), name: "", description: "", category: FOOD_CATEGORIES[1], image: "" });

export function PackageForm({ initial, endpoint, onSaved, onCancel, isAdmin }: {
  initial?: CateringPackage | null; endpoint: string; onSaved: () => void; onCancel: () => void; isAdmin?: boolean;
}) {
  const cats = useFetch<Category[]>("/api/categories");
  const [f, setF] = useState({
    name: initial?.name || "", description: initial?.description || "", category: initial?.category || "",
    image: initial?.image || "", pricePerPerson: String(initial?.pricePerPerson ?? ""), minGuests: String(initial?.minGuests ?? ""),
    additionalInfo: initial?.additionalInfo || "", status: initial?.status || "published",
  });
  const [items, setItems] = useState<MenuItem[]>(initial?.menuItems?.length ? initial.menuItems.map((m) => ({ ...m })) : [blankItem()]);
  const [errs, setErrs] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);
  const set = (k: string, v: string) => setF((s) => ({ ...s, [k]: v }));
  const setItem = (id: string, k: keyof MenuItem, v: string) => setItems((l) => l.map((m) => (m.id === id ? { ...m, [k]: v } : m)));

  const validate = () => {
    const e: Record<string, string> = {};
    if (f.name.trim().length < 3) e.name = "Package name needs at least 3 characters.";
    if (f.description.trim().length < 20) e.description = "Describe the package in at least 20 characters.";
    if (!f.category) e.category = "Choose a category.";
    if (!/^https?:\/\/\S+$/.test(f.image)) e.image = "Enter a valid image URL.";
    if (!(Number(f.pricePerPerson) > 0)) e.pricePerPerson = "Enter a price above zero.";
    if (!(Number.isInteger(Number(f.minGuests)) && Number(f.minGuests) >= 1)) e.minGuests = "Enter a whole number of guests.";
    const filled = items.filter((m) => m.name.trim());
    if (!filled.length) e.items = "Add at least one menu item.";
    if (items.some((m) => m.name.trim() && m.description.trim().length < 3)) e.items = "Every menu item needs a short description.";
    if (items.some((m) => m.image && !/^https?:\/\/\S+$/.test(m.image))) e.items = "Menu item images must be valid URLs.";
    setErrs(e);
    return !Object.keys(e).length;
  };

  const submit = async (ev: React.FormEvent) => {
    ev.preventDefault();
    if (!validate()) return toast.error("Please fix the highlighted fields.");
    setBusy(true);
    try {
      await api(endpoint, {
        method: initial ? "PUT" : "POST", auth: true,
        body: { ...f, name: f.name.trim(), description: f.description.trim(), pricePerPerson: Number(f.pricePerPerson), minGuests: Number(f.minGuests), menuItems: items.filter((m) => m.name.trim()).map((m) => ({ ...m, name: m.name.trim(), description: m.description.trim(), image: m.image || undefined })) },
      });
      toast.success(initial ? "Package updated." : "Package created.");
      onSaved();
    } catch (e) { toast.error(e instanceof Error ? e.message : "Could not save the package."); }
    finally { setBusy(false); }
  };

  return (
    <form onSubmit={submit} className="space-y-5" noValidate>
      <div className="grid gap-5 sm:grid-cols-2">
        <Field label="Package name" error={errs.name}><input className="input" value={f.name} onChange={(e) => set("name", e.target.value)} /></Field>
        <Field label="Catering category" error={errs.category}>
          <select className="input" value={f.category} onChange={(e) => set("category", e.target.value)}>
            <option value="">Select category</option>
            {cats.data?.map((c) => <option key={c._id} value={c.name}>{c.name}</option>)}
          </select>
        </Field>
      </div>
      <Field label="Description" error={errs.description}><textarea rows={3} className="input" value={f.description} onChange={(e) => set("description", e.target.value)} /></Field>
      <div className="grid gap-5 sm:grid-cols-3">
        <Field label="Package image URL" error={errs.image}><input className="input" placeholder="https://…" value={f.image} onChange={(e) => set("image", e.target.value)} /></Field>
        <Field label="Price per person (৳)" error={errs.pricePerPerson}><input type="number" min={1} className="input" value={f.pricePerPerson} onChange={(e) => set("pricePerPerson", e.target.value)} /></Field>
        <Field label="Minimum guests" error={errs.minGuests}><input type="number" min={1} className="input" value={f.minGuests} onChange={(e) => set("minGuests", e.target.value)} /></Field>
      </div>
      {isAdmin && (
        <Field label="Visibility">
          <select className="input sm:max-w-xs" value={f.status} onChange={(e) => set("status", e.target.value)}><option value="published">Published</option><option value="hidden">Hidden</option></select>
        </Field>
      )}
      <Field label="Additional information"><textarea rows={2} className="input" value={f.additionalInfo} onChange={(e) => set("additionalInfo", e.target.value)} /></Field>

      <div>
        <div className="mb-3 flex items-center justify-between"><h4 className="font-bold text-pine-900">Menu items</h4><button type="button" className="btn-outline btn-sm" onClick={() => setItems((l) => [...l, blankItem()])}><Plus className="h-4 w-4" /> Add item</button></div>
        {errs.items && <p className="field-error mb-2">{errs.items}</p>}
        <div className="space-y-3">
          {items.map((m, i) => (
            <div key={m.id} className="rounded-menu border border-mist bg-pine-50/40 p-3">
              <div className="grid gap-3 sm:grid-cols-[1fr_11rem_auto]">
                <input className="input" placeholder={`Item ${i + 1} name`} value={m.name} onChange={(e) => setItem(m.id, "name", e.target.value)} aria-label="Item name" />
                <select className="input" value={m.category} onChange={(e) => setItem(m.id, "category", e.target.value)} aria-label="Food category">{FOOD_CATEGORIES.map((c) => <option key={c}>{c}</option>)}</select>
                <button type="button" className="btn-ghost text-chili-600" onClick={() => setItems((l) => l.filter((x) => x.id !== m.id))} aria-label="Remove item" disabled={items.length === 1}><Trash2 className="h-4 w-4" /></button>
              </div>
              <div className="mt-3 grid gap-3 sm:grid-cols-2">
                <input className="input" placeholder="Short description" value={m.description} onChange={(e) => setItem(m.id, "description", e.target.value)} aria-label="Item description" />
                <input className="input" placeholder="Image URL (optional)" value={m.image || ""} onChange={(e) => setItem(m.id, "image", e.target.value)} aria-label="Item image URL" />
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="flex justify-end gap-3 border-t border-mist pt-4">
        <button type="button" className="btn-ghost" onClick={onCancel}>Cancel</button>
        <button className="btn-primary" disabled={busy}>{busy && <Spinner className="h-4 w-4" />} {initial ? "Save changes" : "Create package"}</button>
      </div>
    </form>
  );
}
