"use client";
import Link from "next/link";
import { Suspense, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Eye, EyeOff } from "lucide-react";
import toast from "react-hot-toast";
import { authClient } from "@/lib/auth-client";
import { Field, PageLoader, Spinner } from "@/components/ui";
import { GoogleButton } from "@/components/GoogleButton";

function LoginForm() {
  const router = useRouter();
  const redirect = useSearchParams().get("redirect") || "/dashboard";
  const { data: session, isPending } = authClient.useSession();
  const [f, setF] = useState({ email: "", password: "" });
  const [errs, setErrs] = useState<Record<string, string>>({});
  const [show, setShow] = useState(false);
  const [busy, setBusy] = useState(false);

  useEffect(() => { if (!isPending && session) router.replace(redirect); }, [session, isPending, redirect, router]);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const er: Record<string, string> = {};
    if (!/^\S+@\S+\.\S+$/.test(f.email)) er.email = "Enter a valid email address.";
    if (!f.password) er.password = "Enter your password.";
    setErrs(er);
    if (Object.keys(er).length) return;
    setBusy(true);
    const { error } = await authClient.signIn.email({ email: f.email, password: f.password });
    setBusy(false);
    if (error) return toast.error(error.message || "Invalid email or password.");
    toast.success("Welcome back!");
    router.push(redirect);
    router.refresh();
  };

  if (isPending || session) return <PageLoader />;

  return (
    <div className="container-x flex min-h-[75vh] items-center justify-center py-12">
      <div className="card w-full max-w-md p-8">
        <h1 className="text-3xl font-extrabold text-pine-900">Welcome back</h1>
        <p className="mt-1 text-sm text-ink/60">Log in to manage your bookings.</p>
        <form onSubmit={submit} className="mt-6 space-y-4" noValidate>
          <Field label="Email" error={errs.email}><input type="email" autoComplete="email" className="input" value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} /></Field>
          <Field label="Password" error={errs.password}>
            <div className="relative">
              <input type={show ? "text" : "password"} autoComplete="current-password" className="input pr-10" value={f.password} onChange={(e) => setF({ ...f, password: e.target.value })} />
              <button type="button" onClick={() => setShow((s) => !s)} className="absolute right-3 top-1/2 -translate-y-1/2 text-ink/50" aria-label={show ? "Hide password" : "Show password"}>{show ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}</button>
            </div>
          </Field>
          <button className="btn-primary w-full" disabled={busy}>{busy && <Spinner className="h-4 w-4" />} Login</button>
        </form>
        <div className="my-5 flex items-center gap-3 text-xs text-ink/50"><span className="h-px flex-1 bg-mist" /> or <span className="h-px flex-1 bg-mist" /></div>
        <GoogleButton redirect={redirect} label="Continue with Google" />
        <p className="mt-6 text-center text-sm text-ink/60">New to CaterPro? <Link href={`/register?redirect=${encodeURIComponent(redirect)}`} className="font-semibold text-pine-700 hover:underline">Create an account</Link></p>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return <Suspense fallback={<PageLoader />}><LoginForm /></Suspense>;
}
