"use client";
import Link from "next/link";

export default function GlobalError({ reset }: { error: Error; reset: () => void }) {
  return (
    <div className="container-x flex min-h-[70vh] flex-col items-center justify-center text-center">
      <h1 className="text-3xl font-bold text-pine-900">Something went wrong</h1>
      <p className="mt-2 max-w-md text-ink/60">An unexpected error occurred. You can try again or return to the homepage.</p>
      <div className="mt-6 flex gap-3">
        <button onClick={reset} className="btn-outline">Try again</button>
        <Link href="/" className="btn-primary">Back to homepage</Link>
      </div>
    </div>
  );
}
