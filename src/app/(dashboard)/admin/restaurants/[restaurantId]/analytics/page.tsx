"use client";

import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { RevenueChart } from "@/features/finance/components/RevenueChart";

interface Props {
  params: { restaurantId: string };
}

export default function AnalyticsPage({ params }: Props) {
  const { restaurantId } = params;

  const { data, isLoading } = useQuery<{
    chartData: Array<{ month: string; revenue: number; netProfit: number; margin: number }>;
  }>({
    queryKey: ["finance", "analytics-chart", restaurantId],
    queryFn: async () => {
      const now = new Date();
      const months = await Promise.all(
        Array.from({ length: 6 }, async (_, i) => {
          const d = new Date(now.getFullYear(), now.getMonth() - (5 - i), 1);
          const y = d.getFullYear();
          const m = d.getMonth() + 1;
          const res = await fetch(
            `/api/finance/restaurants/${restaurantId}/pnl?year=${y}&month=${m}`
          );
          const pnl = await res.json();
          return {
            month: d.toLocaleString("default", { month: "short" }),
            revenue: pnl.totalRevenue ?? 0,
            netProfit: pnl.netProfit ?? 0,
            margin: pnl.netMarginPct ?? 0,
          };
        })
      );
      return { chartData: months };
    },
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Analytics & Reports</h1>
        <p className="text-muted-foreground mt-1">
          Revenue trends, performance benchmarks, and historical data.
        </p>
      </div>

      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-sm">6-Month Revenue & Profitability</CardTitle>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="h-60 bg-muted rounded animate-pulse" />
          ) : (
            <RevenueChart data={data?.chartData ?? []} />
          )}
        </CardContent>
      </Card>
    </div>
  );
}
