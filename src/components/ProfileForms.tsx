"use client";
import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { authClient } from "@/lib/auth-client";
import { api, useFetch } from "@/lib/api";
import { Field, PageLoader, Spinner, ErrorState, Avatar } from "./ui";

export function PersonalProfileForm() {
  const { data: session, isPending } = authClient.useSession();
  const [f, setF] = useState({ name: "", image: "", phone: "" });
  const [errs, setErrs] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (session) setF({ name: session.user.name || "", image: session.user.image || "", phone: (session.user as { phone?: string }).phone || "" });
  }, [session]);

  if (isPending || !session) return <PageLoader />;

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const er: Record<string, string> = {};
    if (f.name.trim().length < 2) er.name = "Enter your name.";
    if (f.image && !/^https?:\/\/\S+$/.test(f.image)) er.image = "Enter a valid image URL.";
    if (f.phone && !/^(\+?88)?01[3-9]\d{8}$/.test(f.phone.replace(/[\s-]/g, ""))) er.phone = "Enter a valid Bangladeshi mobile number.";
    setErrs(er);
    if (Object.keys(er).length) return;
    setBusy(true);
    const { error } = await authClient.updateUser({ name: f.name.trim(), image: f.image || undefined, phone: f.phone } as Parameters<typeof authClient.updateUser>[0]);
    setBusy(false);
    if (error) toast.error(error.message || "Could not update profile.");
    else toast.success("Profile updated.");
  };

  return (
    <form onSubmit={submit} className="card max-w-2xl space-y-5 p-6" noValidate>
      <div className="flex items-center gap-4"><Avatar src={f.image} name={f.name} size={64} /><div><p className="font-bold">{session.user.name}</p><p className="text-sm text-ink/60">{session.user.email}</p></div></div>
      <Field label="Full name" error={errs.name}><input className="input" value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} /></Field>
      <Field label="Profile image URL" error={errs.image}><input className="input" placeholder="https://…" value={f.image} onChange={(e) => setF({ ...f, image: e.target.value })} /></Field>
      <Field label="Contact number" error={errs.phone}><input className="input" placeholder="01XXXXXXXXX" value={f.phone} onChange={(e) => setF({ ...f, phone: e.target.value })} /></Field>
      <Field label="Email (cannot be changed)"><input className="input bg-mist" value={session.user.email} disabled /></Field>
      <button className="btn-primary" disabled={busy}>{busy && <Spinner className="h-4 w-4" />} Save changes</button>
    </form>
  );
}

interface Business { businessName?: string; description?: string; phone?: string; address?: string; businessImage?: string }

export function BusinessProfileForm() {
  const { data, loading, error, reload } = useFetch<Business>("/api/manager/business", true);
  const [f, setF] = useState<Business>({});
  const [errs, setErrs] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);
  useEffect(() => { if (data) setF(data); }, [data]);
  if (loading) return <PageLoader />;
  if (error) return <ErrorState message={error} onRetry={reload} />;

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const er: Record<string, string> = {};
    if ((f.businessName || "").trim().length < 2) er.businessName = "Enter your business name.";
    if (!f.phone || !/^(\+?88)?01[3-9]\d{8}$/.test(f.phone.replace(/[\s-]/g, ""))) er.phone = "Enter a valid contact number.";
    if ((f.address || "").trim().length < 5) er.address = "Enter your business address.";
    if (f.businessImage && !/^https?:\/\/\S+$/.test(f.businessImage)) er.businessImage = "Enter a valid image URL.";
    setErrs(er);
    if (Object.keys(er).length) return;
    setBusy(true);
    try { await api("/api/manager/business", { method: "PUT", auth: true, body: f }); toast.success("Business profile updated."); }
    catch (e2) { toast.error(e2 instanceof Error ? e2.message : "Could not update."); }
    finally { setBusy(false); }
  };

  return (
    <form onSubmit={submit} className="card max-w-2xl space-y-5 p-6" noValidate>
      <Field label="Business name" error={errs.businessName}><input className="input" value={f.businessName || ""} onChange={(e) => setF({ ...f, businessName: e.target.value })} /></Field>
      <Field label="Business description"><textarea rows={4} className="input" value={f.description || ""} onChange={(e) => setF({ ...f, description: e.target.value })} /></Field>
      <div className="grid gap-5 sm:grid-cols-2">
        <Field label="Contact number" error={errs.phone}><input className="input" value={f.phone || ""} onChange={(e) => setF({ ...f, phone: e.target.value })} /></Field>
        <Field label="Business image URL" error={errs.businessImage}><input className="input" value={f.businessImage || ""} onChange={(e) => setF({ ...f, businessImage: e.target.value })} /></Field>
      </div>
      <Field label="Address" error={errs.address}><input className="input" value={f.address || ""} onChange={(e) => setF({ ...f, address: e.target.value })} /></Field>
      <button className="btn-primary" disabled={busy}>{busy && <Spinner className="h-4 w-4" />} Save business info</button>
    </form>
  );
}
