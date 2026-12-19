import Link from "next/link";

export default function NotFound() {
  return (
    <div className="container-x flex min-h-[70vh] flex-col items-center justify-center text-center">
      <p className="font-display text-8xl font-extrabold text-turmeric-500">404</p>
      <h1 className="mt-2 text-3xl font-bold text-pine-900">This page isn’t on the menu</h1>
      <p className="mt-2 max-w-md text-ink/60">The page you’re looking for was moved or never existed. Head back home and pick something else.</p>
      <Link href="/" className="btn-primary mt-6">Back to homepage</Link>
    </div>
  );
}
