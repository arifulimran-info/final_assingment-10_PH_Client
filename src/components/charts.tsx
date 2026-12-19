"use client";
import { Bar, BarChart, CartesianGrid, Cell, Legend, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import type { MonthRevenue, PopularPackage, StatusCount } from "@/lib/types";
import { statusLabel } from "@/lib/utils";

const COLORS = ["#0E3B2E", "#F0A500", "#2F7A5E", "#C23B22", "#8F5F00", "#A9CDBB", "#6B7280"];

export function ChartCard({ title, children, empty }: { title: string; children: React.ReactNode; empty?: boolean }) {
  return (
    <div className="card p-5">
      <h3 className="mb-4 text-base font-bold text-pine-900">{title}</h3>
      <div className="h-64">
        {empty ? <div className="flex h-full items-center justify-center text-sm text-ink/50">No data yet</div> : children}
      </div>
    </div>
  );
}

export function RevenueChart({ data }: { data: MonthRevenue[] }) {
  return (
    <ChartCard title="Monthly revenue (৳)" empty={!data?.length}>
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data}>
          <CartesianGrid strokeDasharray="3 3" stroke="#E6EBE5" vertical={false} />
          <XAxis dataKey="month" tick={{ fontSize: 12 }} />
          <YAxis tick={{ fontSize: 12 }} width={60} />
          <Tooltip formatter={(v) => `৳${Number(v).toLocaleString()}`} />
          <Bar dataKey="revenue" fill="#0E3B2E" radius={[4, 4, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </ChartCard>
  );
}

export function StatusPie({ data }: { data: StatusCount[] }) {
  const rows = (data || []).map((d) => ({ name: statusLabel(d.status), value: d.count }));
  return (
    <ChartCard title="Booking status distribution" empty={!rows.length}>
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Pie data={rows} dataKey="value" nameKey="name" innerRadius={50} outerRadius={85} paddingAngle={2}>
            {rows.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
          </Pie>
          <Tooltip />
          <Legend wrapperStyle={{ fontSize: 12 }} />
        </PieChart>
      </ResponsiveContainer>
    </ChartCard>
  );
}

export function PopularChart({ data, title = "Most popular packages" }: { data: PopularPackage[]; title?: string }) {
  return (
    <ChartCard title={title} empty={!data?.length}>
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} layout="vertical" margin={{ left: 10 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#E6EBE5" horizontal={false} />
          <XAxis type="number" allowDecimals={false} tick={{ fontSize: 12 }} />
          <YAxis type="category" dataKey="name" width={110} tick={{ fontSize: 11 }} />
          <Tooltip />
          <Bar dataKey="bookings" fill="#F0A500" radius={[0, 4, 4, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </ChartCard>
  );
}
