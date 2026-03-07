"use client";

import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

const fmt = (n: number) =>
  new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(n);

const INDUSTRY = {
  foodCostPct: { good: 30, warn: 35, label: "Food Cost %" },
  laborCostPct: { good: 30, warn: 35, label: "Labor Cost %" },
  primeCostPct: { good: 60, warn: 65, label: "Prime Cost %" },
  occupancyPct: { good: 8, warn: 12, label: "Occupancy %" },
  netMarginPct: { good: 15, warn: 8, label: "Net Margin %" },
  rmintFeePct: { good: 5, warn: 8, label: "RMINT Fee %" },
};

type MetricKey = keyof typeof INDUSTRY;

const metricColor = (key: MetricKey, value: number): string => {
  const b = INDUSTRY[key];
  if (key === "netMarginPct") {
    return value >= b.good ? "text-green-600" : value >= b.warn ? "text-yellow-600" : "text-red-600";
  }
  return value <= b.good ? "text-green-600" : value <= b.warn ? "text-yellow-600" : "text-red-600";
};

interface BenchmarkRow {
  id: string;
  name: string;
  revenue: number;
  netProfit: number;
  foodCostPct: number;
  laborCostPct: number;
  primeCostPct: number;
  occupancyPct: number;
  netMarginPct: number;
  rmintFeePct: number;
}

export function AdminBenchmarks() {
  const { data, isLoading } = useQuery<{ benchmarks: BenchmarkRow[] }>({
    queryKey: ["finance", "benchmarks"],
    queryFn: async () => {
      const res = await fetch("/api/restaurants/network/benchmarks");
      if (!res.ok) throw new Error("Failed to load benchmarks");
      return res.json();
    },
  });

  const benchmarks = data?.benchmarks ?? [];

  if (isLoading) {
    return (
      <div className="space-y-4 animate-pulse">
        <div className="h-8 bg-muted rounded w-64" />
        <div className="h-64 bg-muted rounded-lg" />
        <div className="grid grid-cols-3 gap-4 sm:grid-cols-6">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="h-20 bg-muted rounded-lg" />
          ))}
        </div>
      </div>
    );
  }

  if (benchmarks.length === 0) {
    return (
      <p className="text-muted-foreground text-sm py-8 text-center">
        No operating restaurants to benchmark.
      </p>
    );
  }

  const metrics: MetricKey[] = [
    "foodCostPct", "laborCostPct", "primeCostPct",
    "occupancyPct", "netMarginPct", "rmintFeePct",
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4 text-xs text-muted-foreground">
        <span className="flex items-center gap-1">
          <span className="w-2 h-2 rounded-full bg-green-500 inline-block" />
          On target
        </span>
        <span className="flex items-center gap-1">
          <span className="w-2 h-2 rounded-full bg-yellow-400 inline-block" />
          Needs attention
        </span>
        <span className="flex items-center gap-1">
          <span className="w-2 h-2 rounded-full bg-red-500 inline-block" />
          Off target
        </span>
      </div>

      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-sm">Current Month — Operating Restaurants</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <div className="overflow-x-auto rounded-b-lg">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b bg-muted/40">
                  <th className="py-2 px-4 text-left font-medium text-muted-foreground sticky left-0 bg-muted/40">
                    Restaurant
                  </th>
                  <th className="py-2 px-4 text-right font-medium text-muted-foreground">Revenue</th>
                  <th className="py-2 px-4 text-right font-medium text-muted-foreground">Net Profit</th>
                  {metrics.map((m) => (
                    <th key={m} className="py-2 px-4 text-right font-medium text-muted-foreground whitespace-nowrap">
                      {INDUSTRY[m].label}
                    </th>
                  ))}
                </tr>
                <tr className="border-b bg-blue-50/60">
                  <td className="py-1.5 px-4 text-xs text-blue-700 font-medium sticky left-0 bg-blue-50/60">
                    Industry Target
                  </td>
                  <td className="py-1.5 px-4 text-right text-xs text-muted-foreground">—</td>
                  <td className="py-1.5 px-4 text-right text-xs text-muted-foreground">—</td>
                  {metrics.map((m) => (
                    <td key={m} className="py-1.5 px-4 text-right text-xs text-blue-600">
                      {m === "netMarginPct" ? `≥${INDUSTRY[m].good}%` : `≤${INDUSTRY[m].good}%`}
                    </td>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y">
                {benchmarks.map((r) => (
                  <tr key={r.id} className="hover:bg-muted/20 transition-colors">
                    <td className="py-2 px-4 font-medium sticky left-0 bg-background">{r.name}</td>
                    <td className="py-2 px-4 text-right tabular-nums">{fmt(r.revenue)}</td>
                    <td
                      className={`py-2 px-4 text-right tabular-nums font-medium ${
                        r.netProfit >= 0 ? "text-green-600" : "text-red-600"
                      }`}
                    >
                      {fmt(r.netProfit)}
                    </td>
                    {metrics.map((m) => (
                      <td
                        key={m}
                        className={`py-2 px-4 text-right tabular-nums font-medium ${metricColor(m, r[m])}`}
                      >
                        {r[m].toFixed(1)}%
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
        {metrics.map((m) => {
          const avg =
            benchmarks.length > 0
              ? benchmarks.reduce((s, r) => s + r[m], 0) / benchmarks.length
              : 0;
          return (
            <Card key={m}>
              <CardContent className="pt-4 pb-3">
                <p className="text-xs text-muted-foreground mb-1">{INDUSTRY[m].label}</p>
                <p className={`text-2xl font-bold ${metricColor(m, avg)}`}>{avg.toFixed(1)}%</p>
                <p className="text-xs text-muted-foreground mt-1">
                  {m === "netMarginPct" ? `≥${INDUSTRY[m].good}%` : `≤${INDUSTRY[m].good}%`} target
                </p>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
