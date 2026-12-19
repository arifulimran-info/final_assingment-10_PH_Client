"use client";
import { useState } from "react";
import { Search } from "lucide-react";
import { useFetch } from "@/lib/api";
import type { CateringPackage, Paginated } from "@/lib/types";
import { CardSkeletons, EmptyState, ErrorState, PageHeader, Pagination } from "@/components/ui";
import { PackageCard } from "@/components/PackageCard";

export default function CustomerPackages() {
  const [page, setPage] = useState(1);
  const [q, setQ] = useState("");
  const [applied, setApplied] = useState("");
  const { data, loading, error, reload } = useFetch<Paginated<CateringPackage>>(`/api/packages?page=${page}&limit=9&search=${encodeURIComponent(applied)}`);
  return (
    <>
      <PageHeader title="Explore catering packages" text="Open a package to see its menu and send a booking request." />
      <form onSubmit={(e) => { e.preventDefault(); setPage(1); setApplied(q); }} className="relative mb-6 max-w-md">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink/40" />
        <input className="input pl-9" placeholder="Search by package name…" value={q} onChange={(e) => setQ(e.target.value)} />
      </form>
      {loading ? <CardSkeletons count={6} /> : error ? <ErrorState message={error} onRetry={reload} /> : !data?.items.length ? <EmptyState title="No packages found" /> : (
        <>
          <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">{data.items.map((p) => <PackageCard key={p._id} pkg={p} />)}</div>
          <Pagination page={data.page} totalPages={data.totalPages} onChange={setPage} />
        </>
      )}
    </>
  );
}
