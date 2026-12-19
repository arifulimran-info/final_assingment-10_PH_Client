"use client";
import { CheckCircle2, ClipboardList, Clock, Wallet, PartyPopper } from "lucide-react";
import { useFetch } from "@/lib/api";
import type { Booking } from "@/lib/types";
import { bdt } from "@/lib/utils";
import { EmptyState, ErrorState, PageHeader, StatCard, TableSkeleton } from "@/components/ui";
import { BookingsTable } from "@/components/BookingParts";
import Link from "next/link";

interface Stats { totalBookings: number; pending: number; confirmed: number; completed: number; totalPaid: number; recent: Booking[] }

export default function CustomerOverview() {
  const { data, loading, error, reload } = useFetch<Stats>("/api/customer/stats", true);
  return (
    <>
      <PageHeader title="Overview" text="A snapshot of your catering bookings." action={<Link href="/dashboard/customer/packages" className="btn-primary">Explore packages</Link>} />
      {error ? <ErrorState message={error} onRetry={reload} /> : (
        <>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
            <StatCard label="Total bookings" value={loading ? "…" : data?.totalBookings ?? 0} icon={<ClipboardList className="h-5 w-5" />} />
            <StatCard label="Pending requests" value={loading ? "…" : data?.pending ?? 0} icon={<Clock className="h-5 w-5" />} />
            <StatCard label="Confirmed bookings" value={loading ? "…" : data?.confirmed ?? 0} icon={<CheckCircle2 className="h-5 w-5" />} />
            <StatCard label="Completed events" value={loading ? "…" : data?.completed ?? 0} icon={<PartyPopper className="h-5 w-5" />} />
            <StatCard label="Total amount paid" value={loading ? "…" : bdt(data?.totalPaid)} icon={<Wallet className="h-5 w-5" />} />
          </div>
          <h2 className="mb-3 mt-8 text-lg font-bold text-pine-900">Recent bookings</h2>
          {loading ? <TableSkeleton /> : !data?.recent?.length ? <EmptyState title="No bookings yet" text="Pick a package and send your first request." action={<Link href="/dashboard/customer/packages" className="btn-primary">Explore packages</Link>} /> : <BookingsTable rows={data.recent} detailBase="/dashboard/customer/bookings" />}
        </>
      )}
    </>
  );
}
