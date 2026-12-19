"use client";
import { CheckCircle2, ClipboardList, Package, UserCog, Users, Wallet } from "lucide-react";
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { useFetch } from "@/lib/api";
import type { Booking, MonthRevenue, PopularPackage, StatusCount } from "@/lib/types";
import { bdt, fmtDate } from "@/lib/utils";
import { ErrorState, PageHeader, StatCard } from "@/components/ui";
import { ChartCard, PopularChart, RevenueChart, StatusPie } from "@/components/charts";

interface Stats {
  customers: number; managers: number; packages: number; bookings: number; completed: number; revenue: number;
  monthlyRevenue: MonthRevenue[]; statusDistribution: StatusCount[]; popularPackages: PopularPackage[];
  bookingsPerManager: { name: string; count: number }[]; awaitingPayment: Booking[];
}

export default function AdminOverview() {
  const { data, loading, error, reload } = useFetch<Stats>("/api/admin/stats", true);
  const v = (x: React.ReactNode) => (loading ? "…" : x);
  return (
    <>
      <PageHeader title="Platform overview" text="Live statistics across CaterPro." />
      {error ? <ErrorState message={error} onRetry={reload} /> : (
        <>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            <StatCard label="Registered customers" value={v(data?.customers ?? 0)} icon={<Users className="h-5 w-5" />} />
            <StatCard label="Catering managers" value={v(data?.managers ?? 0)} icon={<UserCog className="h-5 w-5" />} />
            <StatCard label="Catering packages" value={v(data?.packages ?? 0)} icon={<Package className="h-5 w-5" />} />
            <StatCard label="Total bookings" value={v(data?.bookings ?? 0)} icon={<ClipboardList className="h-5 w-5" />} />
            <StatCard label="Completed events" value={v(data?.completed ?? 0)} icon={<CheckCircle2 className="h-5 w-5" />} />
            <StatCard label="Total revenue received" value={v(bdt(data?.revenue))} icon={<Wallet className="h-5 w-5" />} />
          </div>
          {data && (
            <>
              <div className="mt-6 grid gap-4 lg:grid-cols-2 2xl:grid-cols-4">
                <RevenueChart data={data.monthlyRevenue} />
                <StatusPie data={data.statusDistribution} />
                <PopularChart data={data.popularPackages} />
                <ChartCard title="Bookings per manager" empty={!data.bookingsPerManager?.length}>
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={data.bookingsPerManager}><CartesianGrid strokeDasharray="3 3" stroke="#E6EBE5" vertical={false} /><XAxis dataKey="name" tick={{ fontSize: 11 }} /><YAxis allowDecimals={false} tick={{ fontSize: 12 }} /><Tooltip /><Bar dataKey="count" fill="#2F7A5E" radius={[4, 4, 0, 0]} /></BarChart>
                  </ResponsiveContainer>
                </ChartCard>
              </div>
              <h2 className="mb-3 mt-8 text-lg font-bold text-pine-900">Completed bookings awaiting payment</h2>
              <div className="card overflow-x-auto">
                {!data.awaitingPayment?.length ? <p className="p-5 text-sm text-ink/60">No completed bookings are waiting for payment.</p> : (
                  <table className="w-full min-w-[600px]"><thead><tr><th className="th">Customer</th><th className="th">Package</th><th className="th">Manager</th><th className="th">Event date</th><th className="th">Amount due</th></tr></thead>
                    <tbody className="divide-y divide-mist">{data.awaitingPayment.map((b) => <tr key={b._id}><td className="td font-semibold">{b.customerName}</td><td className="td">{b.packageName}</td><td className="td">{b.managerName}</td><td className="td">{fmtDate(b.eventDate)}</td><td className="td font-semibold">{bdt(b.totalAmount)}</td></tr>)}</tbody></table>
                )}
              </div>
            </>
          )}
        </>
      )}
    </>
  );
}
