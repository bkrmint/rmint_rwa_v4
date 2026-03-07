"use client";

import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from "recharts";

const fmt = (n: number) =>
  new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(n);

const fmtK = (v: number) =>
  v >= 1000 ? `$${(v / 1000).toFixed(1)}k` : `$${v.toFixed(0)}`;

const PALETTE = [
  "#6366f1", "#22c55e", "#f59e0b", "#ef4444",
  "#3b82f6", "#a855f7", "#14b8a6", "#f97316",
];

interface TrendMonth {
  month: string;
  totalFees: number;
  byRestaurant: Record<string, number>;
}

interface RestaurantTotal {
  id: string;
  name: string;
  location: string;
  status: string;
  totalFees: number;
}

interface RevenueData {
  trend: TrendMonth[];
  totals: RestaurantTotal[];
}

export function AdminRmintRevenue() {
  const { data, isLoading } = useQuery<RevenueData>({
    queryKey: ["finance", "rmint-revenue"],
    queryFn: async () => {
      const res = await fetch("/api/restaurants/network/rmint-revenue?months=6");
      if (!res.ok) throw new Error("Failed to load RMINT revenue");
      return res.json();
    },
  });

  if (isLoading) {
    return (
      <div className="space-y-4 animate-pulse">
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="h-24 bg-muted rounded-lg" />
          ))}
        </div>
        <div className="h-56 bg-muted rounded-lg" />
        <div className="h-48 bg-muted rounded-lg" />
      </div>
    );
  }

  const trend = data?.trend ?? [];
  const totals = data?.totals ?? [];
  const restaurantNames = Array.from(
    new Set(trend.flatMap((m) => Object.keys(m.byRestaurant)))
  );
  const lifetimeTotal = totals.reduce((s, r) => s + r.totalFees, 0);
  const currentMonthTotal = trend.at(-1)?.totalFees ?? 0;
  const prevMonthTotal = trend.length >= 2 ? (trend.at(-2)?.totalFees ?? 0) : 0;
  const mom =
    prevMonthTotal > 0
      ? Math.round(((currentMonthTotal - prevMonthTotal) / prevMonthTotal) * 10000) / 100
      : 0;

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
        <Card>
          <CardContent className="pt-6">
            <p className="text-xs uppercase tracking-wide text-muted-foreground mb-1">
              Lifetime RMINT Revenue
            </p>
            <p className="text-3xl font-bold text-purple-600">{fmt(lifetimeTotal)}</p>
            <p className="text-sm text-muted-foreground mt-1">all time</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <p className="text-xs uppercase tracking-wide text-muted-foreground mb-1">
              Current Month Fees
            </p>
            <p className="text-3xl font-bold text-purple-600">{fmt(currentMonthTotal)}</p>
            <p className="text-sm text-muted-foreground mt-1">month to date</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <p className="text-xs uppercase tracking-wide text-muted-foreground mb-1">
              Month-over-Month
            </p>
            <p className={`text-3xl font-bold ${mom >= 0 ? "text-green-600" : "text-red-600"}`}>
              {mom >= 0 ? "+" : ""}
              {mom.toFixed(1)}%
            </p>
            <p className="text-sm text-muted-foreground mt-1">vs last month</p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-sm">Monthly RMINT Fee Revenue (6 months)</CardTitle>
        </CardHeader>
        <CardContent>
          {trend.length > 0 ? (
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={trend} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis dataKey="month" tick={{ fontSize: 11 }} />
                <YAxis tickFormatter={fmtK} tick={{ fontSize: 11 }} width={48} />
                <Tooltip
                  formatter={(value: number | string | undefined, name: string | undefined) => {
                    const n = typeof value === "number" ? value : Number(value ?? 0);
                    return [fmt(n), name];
                  }}
                />
                <Legend wrapperStyle={{ fontSize: 11 }} />
                {restaurantNames.length === 0 ? (
                  <Bar dataKey="totalFees" name="Total Fees" fill="#6366f1" radius={[3, 3, 0, 0]} />
                ) : (
                  restaurantNames.map((name, i) => (
                    <Bar
                      key={name}
                      dataKey={`byRestaurant.${name}`}
                      name={name}
                      stackId="fees"
                      fill={PALETTE[i % PALETTE.length]}
                      radius={i === restaurantNames.length - 1 ? [3, 3, 0, 0] : [0, 0, 0, 0]}
                    />
                  ))
                )}
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <p className="text-muted-foreground text-sm py-8 text-center">No fee data yet.</p>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-sm">Lifetime Fees by Restaurant</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b bg-muted/40">
                <th className="py-2 px-4 text-left font-medium text-muted-foreground">Restaurant</th>
                <th className="py-2 px-4 text-left font-medium text-muted-foreground">Location</th>
                <th className="py-2 px-4 text-left font-medium text-muted-foreground">Status</th>
                <th className="py-2 px-4 text-right font-medium text-muted-foreground">Total Fees</th>
                <th className="py-2 px-4 text-right font-medium text-muted-foreground">Share</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {totals
                .sort((a, b) => b.totalFees - a.totalFees)
                .map((r) => (
                  <tr key={r.id} className="hover:bg-muted/20 transition-colors">
                    <td className="py-2 px-4 font-medium">{r.name}</td>
                    <td className="py-2 px-4 text-muted-foreground">{r.location}</td>
                    <td className="py-2 px-4">
                      <span className="text-xs font-medium px-1.5 py-0.5 rounded-full bg-green-100 text-green-800">
                        {r.status}
                      </span>
                    </td>
                    <td className="py-2 px-4 text-right tabular-nums font-medium text-purple-600">
                      {fmt(r.totalFees)}
                    </td>
                    <td className="py-2 px-4 text-right tabular-nums text-muted-foreground">
                      {lifetimeTotal > 0
                        ? ((r.totalFees / lifetimeTotal) * 100).toFixed(1) + "%"
                        : "—"}
                    </td>
                  </tr>
                ))}
            </tbody>
            <tfoot>
              <tr className="border-t bg-muted/40 font-semibold">
                <td className="py-2 px-4" colSpan={3}>
                  Network Total
                </td>
                <td className="py-2 px-4 text-right tabular-nums text-purple-600">
                  {fmt(lifetimeTotal)}
                </td>
                <td className="py-2 px-4 text-right">100%</td>
              </tr>
            </tfoot>
          </table>
        </CardContent>
      </Card>
    </div>
  );
}
