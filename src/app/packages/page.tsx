"use client";
import { Suspense, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Search, SlidersHorizontal, X } from "lucide-react";
import { useFetch } from "@/lib/api";
import type { Category, CateringPackage, Paginated } from "@/lib/types";
import { CardSkeletons, EmptyState, ErrorState, Pagination } from "@/components/ui";
import { PackageCard } from "@/components/PackageCard";

const LIMIT = 9;

function PackagesInner() {
  const router = useRouter();
  const sp = useSearchParams();
  const [search, setSearch] = useState(sp.get("search") || "");
  const category = sp.get("category") || "";
  const sort = sp.get("sort") || "";
  const page = Number(sp.get("page") || 1);
  const [min, setMin] = useState(sp.get("minPrice") || "");
  const [max, setMax] = useState(sp.get("maxPrice") || "");
  const searchParam = sp.get("search") || "";
  const minParam = sp.get("minPrice") || "";
  const maxParam = sp.get("maxPrice") || "";

  const setParams = (patch: Record<string, string | number | null>) => {
    const p = new URLSearchParams(sp.toString());
    Object.entries(patch).forEach(([k, v]) => (v === null || v === "" ? p.delete(k) : p.set(k, String(v))));
    if (!("page" in patch)) p.delete("page");
    router.push(`/packages?${p.toString()}`, { scroll: false });
  };

  // debounce search typing
  useEffect(() => {
    const t = setTimeout(() => { if (search !== searchParam) setParams({ search }); }, 450);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [search]);

  const qs = new URLSearchParams({ page: String(page), limit: String(LIMIT) });
  if (searchParam) qs.set("search", searchParam);
  if (category) qs.set("category", category);
  if (minParam) qs.set("minPrice", minParam);
  if (maxParam) qs.set("maxPrice", maxParam);
  if (sort) qs.set("sort", sort);

  const { data, loading, error, reload } = useFetch<Paginated<CateringPackage>>(`/api/packages?${qs.toString()}`);
  const cats = useFetch<Category[]>("/api/categories");
  const hasFilters = !!(searchParam || category || minParam || maxParam || sort);

  const clear = () => { setSearch(""); setMin(""); setMax(""); router.push("/packages"); };

  return (
    <div className="container-x py-12">
      <div className="mb-8">
        <h1 className="text-4xl font-extrabold text-pine-900">Catering services</h1>
        <p className="mt-2 text-ink/65">Fixed per-person prices, full menus, verified partners.</p>
      </div>

      <div className="grid gap-8 lg:grid-cols-[17rem_1fr]">
        <aside className="card h-fit space-y-5 p-5 lg:sticky lg:top-24">
          <div className="flex items-center gap-2 font-bold text-pine-900"><SlidersHorizontal className="h-4 w-4" /> Filters</div>
          <div>
            <label className="label" htmlFor="cat">Category</label>
            <select id="cat" className="input" value={category} onChange={(e) => setParams({ category: e.target.value })}>
              <option value="">All categories</option>
              {cats.data?.map((c) => <option key={c._id} value={c.name}>{c.name}</option>)}
            </select>
          </div>
          <div>
            <p className="label">Price per person (৳)</p>
            <div className="flex items-center gap-2">
              <input className="input" type="number" min={0} placeholder="Min" value={min} onChange={(e) => setMin(e.target.value)} aria-label="Minimum price" />
              <span>–</span>
              <input className="input" type="number" min={0} placeholder="Max" value={max} onChange={(e) => setMax(e.target.value)} aria-label="Maximum price" />
            </div>
            <button className="btn-outline btn-sm mt-3 w-full" onClick={() => setParams({ minPrice: min, maxPrice: max })}>Apply price range</button>
          </div>
          <div>
            <label className="label" htmlFor="sort">Sort by</label>
            <select id="sort" className="input" value={sort} onChange={(e) => setParams({ sort: e.target.value })}>
              <option value="">Newest first</option>
              <option value="price_asc">Price: Low to High</option>
              <option value="price_desc">Price: High to Low</option>
            </select>
          </div>
          {hasFilters && <button className="btn-ghost w-full text-chili-600" onClick={clear}><X className="h-4 w-4" /> Clear filters</button>}
        </aside>

        <section>
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink/40" />
            <input className="input pl-9" placeholder="Search packages by name…" value={search} onChange={(e) => setSearch(e.target.value)} aria-label="Search packages" />
          </div>
          <p className="my-5 text-sm text-ink/60" aria-live="polite">{loading ? "Loading packages…" : `${data?.total ?? 0} package${data?.total === 1 ? "" : "s"} available`}</p>
          {loading ? <CardSkeletons count={6} /> : error ? <ErrorState message={error} onRetry={reload} /> :
            !data?.items.length ? <EmptyState title="No packages match your search" text="Try a different keyword or widen the price range." action={hasFilters ? <button className="btn-primary" onClick={clear}>Clear filters</button> : undefined} /> : (
              <>
                <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">{data.items.map((p) => <PackageCard key={p._id} pkg={p} />)}</div>
                <Pagination page={data.page} totalPages={data.totalPages} onChange={(p) => { setParams({ page: p }); window.scrollTo({ top: 0, behavior: "smooth" }); }} />
              </>
            )}
        </section>
      </div>
    </div>
  );
}

export default function PackagesPage() {
  return <Suspense fallback={<div className="container-x py-12"><CardSkeletons count={6} /></div>}><PackagesInner /></Suspense>;
}
