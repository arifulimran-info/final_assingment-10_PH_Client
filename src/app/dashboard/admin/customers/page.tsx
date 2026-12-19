"use client";
import { useState } from "react";
import { Search } from "lucide-react";
import toast from "react-hot-toast";
import { api, useFetch } from "@/lib/api";
import type { AppUser } from "@/lib/types";
import { fmtDate } from "@/lib/utils";
import { Avatar, ConfirmDialog, EmptyState, ErrorState, Modal, PageHeader, StatusBadge, TableSkeleton } from "@/components/ui";

export default function AdminCustomers() {
  const [q, setQ] = useState("");
  const [applied, setApplied] = useState("");
  const { data, loading, error, reload } = useFetch<AppUser[]>(`/api/admin/customers?search=${encodeURIComponent(applied)}`, true);
  const [view, setView] = useState<AppUser | null>(null);
  const [change, setChange] = useState<{ u: AppUser; role: "admin" | "manager" } | null>(null);
  const [busy, setBusy] = useState(false);

  const run = async () => {
    if (!change) return;
    setBusy(true);
    try { await api(`/api/admin/users/${change.u._id || change.u.id}/role`, { method: "PATCH", auth: true, body: { role: change.role } }); toast.success(`Role changed to ${change.role}.`); setChange(null); reload(); }
    catch (e) { toast.error(e instanceof Error ? e.message : "Could not change role."); }
    finally { setBusy(false); }
  };

  return (
    <>
      <PageHeader title="Customers" text="Search customers and promote trusted users to Manager or Admin." />
      <form onSubmit={(e) => { e.preventDefault(); setApplied(q); }} className="relative mb-5 max-w-md">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink/40" />
        <input className="input pl-9" placeholder="Search by name or email…" value={q} onChange={(e) => setQ(e.target.value)} />
      </form>
      {loading ? <TableSkeleton /> : error ? <ErrorState message={error} onRetry={reload} /> : !data?.length ? <EmptyState title="No customers found" /> : (
        <div className="card overflow-x-auto">
          <table className="w-full min-w-[700px]">
            <thead><tr><th className="th">Customer</th><th className="th">Phone</th><th className="th">Role</th><th className="th">Joined</th><th className="th" /></tr></thead>
            <tbody className="divide-y divide-mist">
              {data.map((u) => (
                <tr key={u._id || u.id}>
                  <td className="td"><div className="flex items-center gap-3"><Avatar src={u.image} name={u.name} size={36} /><div><p className="font-semibold">{u.name}</p><p className="text-xs text-ink/55">{u.email}</p></div></div></td>
                  <td className="td">{u.phone || "—"}</td><td className="td"><StatusBadge status={u.role} /></td><td className="td">{fmtDate(u.createdAt)}</td>
                  <td className="td"><div className="flex justify-end gap-1.5">
                    <button className="btn-outline btn-sm" onClick={() => setView(u)}>View</button>
                    <button className="btn-ghost btn-sm" onClick={() => setChange({ u, role: "manager" })}>Make manager</button>
                    <button className="btn-ghost btn-sm" onClick={() => setChange({ u, role: "admin" })}>Make admin</button>
                  </div></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <Modal open={!!view} onClose={() => setView(null)} title="Customer information">
        {view && <div className="space-y-3 text-sm"><div className="flex items-center gap-3"><Avatar src={view.image} name={view.name} size={56} /><div><p className="text-lg font-bold">{view.name}</p><p className="text-ink/60">{view.email}</p></div></div>
          <div className="leader"><span className="text-ink/60">Phone</span><span className="font-semibold">{view.phone || "—"}</span></div>
          <div className="leader"><span className="text-ink/60">Role</span><StatusBadge status={view.role} /></div>
          <div className="leader"><span className="text-ink/60">Joined</span><span className="font-semibold">{fmtDate(view.createdAt)}</span></div></div>}
      </Modal>
      <ConfirmDialog open={!!change} loading={busy} title={`Change role to ${change?.role}?`} message={`${change?.u.name} will get ${change?.role} permissions immediately.`} confirmLabel="Change role" onConfirm={run} onClose={() => setChange(null)} />
    </>
  );
}
