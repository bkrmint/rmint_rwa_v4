"use client";

import { useQuery } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

const fmt = (n: number) =>
  new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(n);

const pctColor = (n: number) =>
  n >= 15 ? "text-green-600" : n >= 0 ? "text-yellow-600" : "text-red-600";

const STATUS_VARIANT: Record<string, string> = {
  PROVISIONING: "bg-yellow-100 text-yellow-800 border-yellow-200",
  BUILDOUT: "bg-blue-100 text-blue-800 border-blue-200",
  OPERATING: "bg-green-100 text-green-800 border-green-200",
  PAUSED: "bg-gray-100 text-gray-800 border-gray-200",
  ARCHIVED: "bg-red-100 text-red-800 border-red-200",
};

interface RestaurantRow {
  id: string;
  name: string;
  location: string;
  status: string;
  revenue: number;
  netProfit: number;
  margin: number;
  rmintFees: number;
}

interface PortfolioData {
  restaurants: RestaurantRow[];
  totals: {
    totalRestaurants: number;
    operatingCount: number;
    revenue: number;
    netProfit: number;
    rmintFees: number;
  };
}

export function AdminPortfolio() {
  const router = useRouter();
  const { data, isLoading } = useQuery<PortfolioData>({
    queryKey: ["finance", "portfolio"],
    queryFn: async () => {
      const res = await fetch("/api/restaurants");
      if (!res.ok) throw new Error("Failed to load portfolio");
      return res.json();
    },
  });

  if (isLoading) {
    return (
      <div className="space-y-4 animate-pulse">
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="h-24 bg-muted rounded-lg" />
          ))}
        </div>
        <div className="h-64 bg-muted rounded-lg" />
      </div>
    );
  }

  if (!data) return null;

  const { totals, restaurants } = data;

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        <Card>
          <CardContent className="pt-6">
            <p className="text-xs uppercase tracking-wide text-muted-foreground mb-1">
              Total Restaurants
            </p>
            <p className="text-3xl font-bold">{totals.totalRestaurants}</p>
            <p className="text-sm text-muted-foreground mt-1">{totals.operatingCount} operating</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <p className="text-xs uppercase tracking-wide text-muted-foreground mb-1">
              MTD Network Revenue
            </p>
            <p className="text-3xl font-bold">{fmt(totals.revenue)}</p>
            <p className="text-sm text-muted-foreground mt-1">month to date</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <p className="text-xs uppercase tracking-wide text-muted-foreground mb-1">
              MTD Net Profit
            </p>
            <p className={`text-3xl font-bold ${pctColor(totals.netProfit)}`}>
              {fmt(totals.netProfit)}
            </p>
            <p className="text-sm text-muted-foreground mt-1">across all locations</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <p className="text-xs uppercase tracking-wide text-muted-foreground mb-1">
              MTD RMINT Fees
            </p>
            <p className="text-3xl font-bold text-purple-600">{fmt(totals.rmintFees)}</p>
            <p className="text-sm text-muted-foreground mt-1">platform revenue</p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-sm">Month-to-Date by Restaurant</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <div className="overflow-x-auto rounded-b-lg">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b bg-muted/40">
                  <th className="py-2 px-4 text-left font-medium text-muted-foreground">Restaurant</th>
                  <th className="py-2 px-4 text-left font-medium text-muted-foreground">Location</th>
                  <th className="py-2 px-4 text-left font-medium text-muted-foreground">Status</th>
                  <th className="py-2 px-4 text-right font-medium text-muted-foreground">Revenue</th>
                  <th className="py-2 px-4 text-right font-medium text-muted-foreground">Net Profit</th>
                  <th className="py-2 px-4 text-right font-medium text-muted-foreground">Margin</th>
                  <th className="py-2 px-4 text-right font-medium text-muted-foreground">RMINT Fee</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {restaurants.map((r) => (
                  <tr
                    key={r.id}
                    className="hover:bg-muted/20 cursor-pointer transition-colors"
                    onClick={() => router.push(`/admin/restaurants/${r.id}/financials`)}
                  >
                    <td className="py-2 px-4 font-medium">{r.name}</td>
                    <td className="py-2 px-4 text-muted-foreground">{r.location}</td>
                    <td className="py-2 px-4">
                      <span
                        className={`text-xs font-medium px-1.5 py-0.5 rounded-full border ${STATUS_VARIANT[r.status] ?? ""}`}
                      >
                        {r.status}
                      </span>
                    </td>
                    <td className="py-2 px-4 text-right tabular-nums">{fmt(r.revenue)}</td>
                    <td className={`py-2 px-4 text-right tabular-nums font-medium ${pctColor(r.netProfit)}`}>
                      {fmt(r.netProfit)}
                    </td>
                    <td className={`py-2 px-4 text-right tabular-nums ${pctColor(r.margin)}`}>
                      {r.margin.toFixed(1)}%
                    </td>
                    <td className="py-2 px-4 text-right tabular-nums text-purple-600">
                      {fmt(r.rmintFees)}
                    </td>
                  </tr>
                ))}
              </tbody>
              <tfoot>
                <tr className="border-t bg-muted/40 font-semibold">
                  <td className="py-2 px-4" colSpan={3}>
                    Network Total
                  </td>
                  <td className="py-2 px-4 text-right tabular-nums">{fmt(totals.revenue)}</td>
                  <td className={`py-2 px-4 text-right tabular-nums ${pctColor(totals.netProfit)}`}>
                    {fmt(totals.netProfit)}
                  </td>
                  <td className="py-2 px-4 text-right">—</td>
                  <td className="py-2 px-4 text-right tabular-nums text-purple-600">
                    {fmt(totals.rmintFees)}
                  </td>
                </tr>
              </tfoot>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
