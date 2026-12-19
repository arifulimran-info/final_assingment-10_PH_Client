"use client";
import { useState } from "react";
import { Plus } from "lucide-react";
import toast from "react-hot-toast";
import { api, useFetch } from "@/lib/api";
import type { AppUser, Booking, CateringPackage } from "@/lib/types";
import { bdt, fmtDate } from "@/lib/utils";
import { Avatar, ConfirmDialog, EmptyState, ErrorState, Modal, PageHeader, PageLoader, Spinner, StatusBadge, TableSkeleton } from "@/components/ui";

interface ManagerRow extends AppUser { businessName?: string; packagesCount?: number; bookingsCount?: number }
interface ManagerDetail { manager: ManagerRow & { phone?: string; address?: string; description?: string }; packages: CateringPackage[]; bookings: Booking[] }

export default function AdminManagers() {
  const { data, loading, error, reload } = useFetch<ManagerRow[]>("/api/admin/managers", true);
  const [addOpen, setAddOpen] = useState(false);
  const [email, setEmail] = useState("");
  const [busy, setBusy] = useState(false);
  const [toggle, setToggle] = useState<ManagerRow | null>(null);
  const [detailId, setDetailId] = useState<string | null>(null);
  const detail = useFetch<ManagerDetail>(detailId ? `/api/admin/managers/${detailId}` : null, true);

  const authorize = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!/^\S+@\S+\.\S+$/.test(email)) return toast.error("Enter a valid email address.");
    setBusy(true);
    try { await api("/api/admin/managers", { method: "POST", auth: true, body: { email: email.trim().toLowerCase() } }); toast.success("User authorized as catering manager."); setAddOpen(false); setEmail(""); reload(); }
    catch (er) { toast.error(er instanceof Error ? er.message : "Could not authorize."); }
    finally { setBusy(false); }
  };

  const changeStatus = async () => {
    if (!toggle) return;
    setBusy(true);
    try { await api(`/api/admin/managers/${toggle._id || toggle.id}/status`, { method: "PATCH", auth: true, body: { isActive: !(toggle.isActive !== false) } }); toast.success("Manager status updated."); setToggle(null); reload(); }
    catch (er) { toast.error(er instanceof Error ? er.message : "Could not update."); }
    finally { setBusy(false); }
  };

  return (
    <>
      <PageHeader title="Catering managers" text="Only admins can create or authorize catering managers." action={<button className="btn-primary" onClick={() => setAddOpen(true)}><Plus className="h-4 w-4" /> Authorize manager</button>} />
      {loading ? <TableSkeleton /> : error ? <ErrorState message={error} onRetry={reload} /> : !data?.length ? <EmptyState title="No catering managers yet" text="Ask a registered user for their email and authorize them as a manager." /> : (
        <div className="card overflow-x-auto">
          <table className="w-full min-w-[800px]">
            <thead><tr><th className="th">Manager</th><th className="th">Business</th><th className="th">Packages</th><th className="th">Bookings</th><th className="th">Account</th><th className="th" /></tr></thead>
            <tbody className="divide-y divide-mist">
              {data.map((m) => (
                <tr key={m._id || m.id}>
                  <td className="td"><div className="flex items-center gap-3"><Avatar src={m.image} name={m.name} size={36} /><div><p className="font-semibold">{m.name}</p><p className="text-xs text-ink/55">{m.email}</p></div></div></td>
                  <td className="td">{m.businessName || "—"}</td><td className="td">{m.packagesCount ?? 0}</td><td className="td">{m.bookingsCount ?? 0}</td>
                  <td className="td"><StatusBadge status={m.isActive === false ? "inactive" : "active"} /></td>
                  <td className="td"><div className="flex justify-end gap-1.5">
                    <button className="btn-outline btn-sm" onClick={() => setDetailId((m._id || m.id) as string)}>View</button>
                    <button className={m.isActive === false ? "btn-primary btn-sm" : "btn-danger btn-sm"} onClick={() => setToggle(m)}>{m.isActive === false ? "Activate" : "Deactivate"}</button>
                  </div></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <Modal open={addOpen} onClose={() => setAddOpen(false)} title="Authorize a catering manager">
        <form onSubmit={authorize} className="space-y-4" noValidate>
          <p className="text-sm text-ink/65">The person must already have a CaterPro account. Enter the email they registered with.</p>
          <input className="input" type="email" placeholder="manager@example.com" value={email} onChange={(e) => setEmail(e.target.value)} />
          <div className="flex justify-end gap-3"><button type="button" className="btn-ghost" onClick={() => setAddOpen(false)}>Cancel</button><button className="btn-primary" disabled={busy}>{busy && <Spinner className="h-4 w-4" />} Authorize</button></div>
        </form>
      </Modal>

      <ConfirmDialog open={!!toggle} loading={busy} danger={toggle?.isActive !== false} title={toggle?.isActive === false ? "Activate this manager?" : "Deactivate this manager?"}
        message={toggle?.isActive === false ? "They will be able to log in and manage packages again." : "They will lose dashboard access and their packages are hidden from customers."}
        confirmLabel={toggle?.isActive === false ? "Activate" : "Deactivate"} onConfirm={changeStatus} onClose={() => setToggle(null)} />

      <Modal wide open={!!detailId} onClose={() => setDetailId(null)} title="Manager details">
        {detail.loading ? <PageLoader /> : detail.error ? <ErrorState message={detail.error} /> : detail.data && (
          <div className="space-y-6 text-sm">
            <div><p className="text-lg font-bold">{detail.data.manager.name}</p><p className="text-ink/60">{detail.data.manager.email} · {detail.data.manager.phone || "No phone"}</p>{detail.data.manager.businessName && <p className="mt-1">{detail.data.manager.businessName} — {detail.data.manager.address}</p>}</div>
            <div><h4 className="mb-2 font-bold text-pine-900">Packages ({detail.data.packages.length})</h4>
              {detail.data.packages.length ? <ul className="divide-y divide-mist rounded-menu border border-mist">{detail.data.packages.map((p) => <li key={p._id} className="flex justify-between px-3 py-2"><span>{p.name}</span><span className="font-semibold">{bdt(p.pricePerPerson)} / person</span></li>)}</ul> : <p className="text-ink/60">No packages.</p>}</div>
            <div><h4 className="mb-2 font-bold text-pine-900">Bookings ({detail.data.bookings.length})</h4>
              {detail.data.bookings.length ? <ul className="divide-y divide-mist rounded-menu border border-mist">{detail.data.bookings.map((b) => <li key={b._id} className="flex flex-wrap justify-between gap-2 px-3 py-2"><span>{b.customerName} · {b.packageName} · {fmtDate(b.eventDate)}</span><span className="flex gap-2"><StatusBadge status={b.status} /><span className="font-semibold">{bdt(b.totalAmount)}</span></span></li>)}</ul> : <p className="text-ink/60">No bookings.</p>}</div>
          </div>
        )}
      </Modal>
    </>
  );
}
