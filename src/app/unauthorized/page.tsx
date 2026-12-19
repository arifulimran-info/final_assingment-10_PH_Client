import Link from "next/link";
import { ShieldAlert } from "lucide-react";

export const metadata = { title: "Unauthorized" };

export default function Unauthorized() {
  return (
    <div className="container-x flex min-h-[70vh] flex-col items-center justify-center text-center">
      <ShieldAlert className="h-14 w-14 text-chili-500" />
      <h1 className="mt-4 text-3xl font-bold text-pine-900">You don’t have access to this page</h1>
      <p className="mt-2 max-w-md text-ink/60">Your account role doesn’t allow this area. If you think this is a mistake, contact the platform admin.</p>
      <div className="mt-6 flex gap-3">
        <Link href="/dashboard" className="btn-outline">My dashboard</Link>
        <Link href="/" className="btn-primary">Back to homepage</Link>
      </div>
    </div>
  );
}
