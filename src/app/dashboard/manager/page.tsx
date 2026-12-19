"use client";
import { BookOpen, CalendarCheck, CheckCircle2, CircleDollarSign, Hourglass, Package, Wallet } from "lucide-react";
import { useFetch } from "@/lib/api";
import type { MonthRevenue, PopularPackage, StatusCount } from "@/lib/types";
import { bdt } from "@/lib/utils";
import { ErrorState, PageHeader, StatCard } from "@/components/ui";
import { PopularChart, RevenueChart, StatusPie } from "@/components/charts";

interface Stats {
  totalPackages: number; totalRequests: number; confirmed: number; completed: number; totalRevenue: number;
  awaitingPayment: { count: number; amount: number }; successfulTransactions: number;
  monthlyRevenue: MonthRevenue[]; statusDistribution: StatusCount[]; popularPackages: PopularPackage[];
}

export default function ManagerOverview() {
  const { data, loading, error, reload } = useFetch<Stats>("/api/manager/stats", true);
  const v = (x: React.ReactNode) => (loading ? "…" : x);
  return (
    <>
      <PageHeader title="Overview" text="How your catering business is doing." />
      {error ? <ErrorState message={error} onRetry={reload} /> : (
        <>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            <StatCard label="Total catering packages" value={v(data?.totalPackages ?? 0)} icon={<Package className="h-5 w-5" />} />
            <StatCard label="Total booking requests" value={v(data?.totalRequests ?? 0)} icon={<BookOpen className="h-5 w-5" />} />
            <StatCard label="Confirmed bookings" value={v(data?.confirmed ?? 0)} icon={<CalendarCheck className="h-5 w-5" />} />
            <StatCard label="Completed events" value={v(data?.completed ?? 0)} icon={<CheckCircle2 className="h-5 w-5" />} />
            <StatCard label="Total revenue received" value={v(bdt(data?.totalRevenue))} icon={<Wallet className="h-5 w-5" />} hint={`${data?.successfulTransactions ?? 0} successful transactions`} />
            <StatCard label="Completed events awaiting payment" value={v(data?.awaitingPayment?.count ?? 0)} icon={<Hourglass className="h-5 w-5" />} hint={`${bdt(data?.awaitingPayment?.amount)} pending`} />
          </div>
          {!loading && data && (
            <div className="mt-6 grid gap-4 lg:grid-cols-2 2xl:grid-cols-3">
              <RevenueChart data={data.monthlyRevenue} />
              <StatusPie data={data.statusDistribution} />
              <PopularChart data={data.popularPackages} />
            </div>
          )}
        </>
      )}
    </>
  );
}
