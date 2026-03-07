"use client";

import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

const fmt = (n: number) =>
  new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(n);

interface Props {
  restaurantId: string;
}

interface SummaryData {
  today: { totalRevenue: number; orderCount: number; avgCheck: number };
  month: {
    totalRevenue: number;
    netProfit: number;
    netMarginPct: number;
    foodCostPct: number;
    laborCostPct: number;
    totalCOGS: number;
    grossProfit: number;
    totalOpEx: number;
    primeCostPct: number;
  };
}

export function DailySummary({ restaurantId }: Props) {
  const { data, isLoading } = useQuery<SummaryData>({
    queryKey: ["finance", "summary", restaurantId],
    queryFn: async () => {
      const res = await fetch(`/api/finance/restaurants/${restaurantId}/summary`);
      if (!res.ok) throw new Error("Failed to load summary");
      return res.json();
    },
  });

  if (isLoading) {
    return (
      <div className="space-y-4 animate-pulse">
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="h-24 rounded-lg bg-muted" />
          ))}
        </div>
        <div className="h-40 rounded-lg bg-muted" />
      </div>
    );
  }

  const today = data?.today;
  const month = data?.month;

  const metrics = [
    {
      label: "Today's Revenue",
      value: fmt(today?.totalRevenue ?? 0),
      sub: `${today?.orderCount ?? 0} orders`,
    },
    {
      label: "Avg Check",
      value: fmt(today?.avgCheck ?? 0),
      sub: "per order today",
    },
    {
      label: "MTD Revenue",
      value: fmt(month?.totalRevenue ?? 0),
      sub: "month to date",
    },
    {
      label: "MTD Net Profit",
      value: fmt(month?.netProfit ?? 0),
      sub: `${(month?.netMarginPct ?? 0).toFixed(1)}% margin`,
      highlight: (month?.netProfit ?? 0) >= 0 ? "text-green-600" : "text-red-600",
    },
    {
      label: "Food Cost %",
      value: `${(month?.foodCostPct ?? 0).toFixed(1)}%`,
      sub: "target: 25–30%",
      highlight:
        (month?.foodCostPct ?? 0) > 30
          ? "text-red-600"
          : (month?.foodCostPct ?? 0) > 25
          ? "text-yellow-600"
          : "text-green-600",
    },
    {
      label: "Labor Cost %",
      value: `${(month?.laborCostPct ?? 0).toFixed(1)}%`,
      sub: "target: 25–30%",
      highlight:
        (month?.laborCostPct ?? 0) > 35
          ? "text-red-600"
          : (month?.laborCostPct ?? 0) > 30
          ? "text-yellow-600"
          : "text-green-600",
    },
  ];

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
        {metrics.map((m) => (
          <Card key={m.label}>
            <CardHeader className="pb-1 pt-4 px-4">
              <CardTitle className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
                {m.label}
              </CardTitle>
            </CardHeader>
            <CardContent className="px-4 pb-4">
              <p className={`text-2xl font-bold ${m.highlight ?? ""}`}>{m.value}</p>
              <p className="text-xs text-muted-foreground mt-0.5">{m.sub}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-sm">Month-to-Date Snapshot</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 gap-x-8 gap-y-2 text-sm">
            {[
              ["Total Revenue", fmt(month?.totalRevenue ?? 0)],
              ["Total COGS", fmt(month?.totalCOGS ?? 0)],
              ["Gross Profit", fmt(month?.grossProfit ?? 0)],
              ["Operating Expenses", fmt(month?.totalOpEx ?? 0)],
              ["Prime Cost %", `${(month?.primeCostPct ?? 0).toFixed(1)}%`],
            ].map(([label, value]) => (
              <div key={label} className="flex justify-between border-b py-1">
                <span className="text-muted-foreground">{label}</span>
                <span className="font-medium">{value}</span>
              </div>
            ))}
            <div className="flex justify-between py-1">
              <span className="font-semibold">Net Profit</span>
              <span
                className={`font-bold ${(month?.netProfit ?? 0) >= 0 ? "text-green-600" : "text-red-600"}`}
              >
                {fmt(month?.netProfit ?? 0)}
              </span>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
