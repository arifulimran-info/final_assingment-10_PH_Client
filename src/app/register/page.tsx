"use client";
import Link from "next/link";
import { Suspense, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Eye, EyeOff } from "lucide-react";
import toast from "react-hot-toast";
import { authClient } from "@/lib/auth-client";
import { Field, PageLoader, Spinner } from "@/components/ui";
import { GoogleButton } from "@/components/GoogleButton";

function RegisterForm() {
  const router = useRouter();
  const redirect = useSearchParams().get("redirect") || "/dashboard";
  const { data: session, isPending } = authClient.useSession();
  const [f, setF] = useState({ name: "", email: "", phone: "", image: "", password: "", confirm: "" });
  const [errs, setErrs] = useState<Record<string, string>>({});
  const [show, setShow] = useState(false);
  const [busy, setBusy] = useState(false);
  const set = (k: string, v: string) => setF((s) => ({ ...s, [k]: v }));

  useEffect(() => { if (!isPending && session) router.replace(redirect); }, [session, isPending, redirect, router]);

  const validate = () => {
    const e: Record<string, string> = {};
    if (f.name.trim().length < 2) e.name = "Enter your full name.";
    if (!/^\S+@\S+\.\S+$/.test(f.email)) e.email = "Enter a valid email address.";
    if (f.phone && !/^(\+?88)?01[3-9]\d{8}$/.test(f.phone.replace(/[\s-]/g, ""))) e.phone = "Enter a valid Bangladeshi mobile number.";
    if (f.image && !/^https?:\/\/\S+$/.test(f.image)) e.image = "Enter a valid image URL (https://…).";
    if (f.password.length < 8) e.password = "Use at least 8 characters.";
    else if (!/[A-Z]/.test(f.password) || !/[a-z]/.test(f.password) || !/\d/.test(f.password)) e.password = "Include an uppercase letter, a lowercase letter and a number.";
    if (f.confirm !== f.password) e.confirm = "Passwords do not match.";
    setErrs(e);
    return !Object.keys(e).length;
  };

  const submit = async (ev: React.FormEvent) => {
    ev.preventDefault();
    if (!validate()) return;
    setBusy(true);
    const { error } = await authClient.signUp.email({
      name: f.name.trim(), email: f.email, password: f.password, image: f.image || undefined,
      ...(f.phone ? { phone: f.phone } : {}),
    } as Parameters<typeof authClient.signUp.email>[0]);
    setBusy(false);
    if (error) return toast.error(/exist|already/i.test(error.message || "") ? "An account with this email already exists." : error.message || "Registration failed.");
    toast.success("Account created. Welcome to CaterPro!");
    router.push(redirect);
    router.refresh();
  };

  if (isPending || session) return <PageLoader />;

  return (
    <div className="container-x flex min-h-[75vh] items-center justify-center py-12">
      <div className="card w-full max-w-lg p-8">
        <h1 className="text-3xl font-extrabold text-pine-900">Create your account</h1>
        <p className="mt-1 text-sm text-ink/60">Book catering for your next event.</p>
        <form onSubmit={submit} className="mt-6 space-y-4" noValidate>
          <Field label="Full name" error={errs.name}><input className="input" autoComplete="name" value={f.name} onChange={(e) => set("name", e.target.value)} /></Field>
          <Field label="Email" error={errs.email}><input type="email" autoComplete="email" className="input" value={f.email} onChange={(e) => set("email", e.target.value)} /></Field>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Phone (optional)" error={errs.phone}><input className="input" placeholder="01XXXXXXXXX" value={f.phone} onChange={(e) => set("phone", e.target.value)} /></Field>
            <Field label="Profile image URL (optional)" error={errs.image}><input className="input" placeholder="https://…" value={f.image} onChange={(e) => set("image", e.target.value)} /></Field>
          </div>
          <Field label="Password" error={errs.password}>
            <div className="relative">
              <input type={show ? "text" : "password"} autoComplete="new-password" className="input pr-10" value={f.password} onChange={(e) => set("password", e.target.value)} />
              <button type="button" onClick={() => setShow((s) => !s)} className="absolute right-3 top-1/2 -translate-y-1/2 text-ink/50" aria-label={show ? "Hide password" : "Show password"}>{show ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}</button>
            </div>
          </Field>
          <Field label="Confirm password" error={errs.confirm}><input type={show ? "text" : "password"} autoComplete="new-password" className="input" value={f.confirm} onChange={(e) => set("confirm", e.target.value)} /></Field>
          <button className="btn-primary w-full" disabled={busy}>{busy && <Spinner className="h-4 w-4" />} Register</button>
        </form>
        <div className="my-5 flex items-center gap-3 text-xs text-ink/50"><span className="h-px flex-1 bg-mist" /> or <span className="h-px flex-1 bg-mist" /></div>
        <GoogleButton redirect={redirect} label="Sign up with Google" />
        <p className="mt-6 text-center text-sm text-ink/60">Already registered? <Link href={`/login?redirect=${encodeURIComponent(redirect)}`} className="font-semibold text-pine-700 hover:underline">Login</Link></p>
      </div>
    </div>
  );
}

export default function RegisterPage() {
  return <Suspense fallback={<PageLoader />}><RegisterForm /></Suspense>;
}
