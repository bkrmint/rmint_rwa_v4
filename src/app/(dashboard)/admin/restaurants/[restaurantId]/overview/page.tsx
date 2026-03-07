"use client";

import { useQuery } from "@tanstack/react-query";
import Link from "next/link";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  DollarSign,
  Receipt,
  CreditCard,
  BarChart3,
  Users,
  Loader2,
  Utensils,
} from "lucide-react";

const fmt = (n: number) =>
  new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 }).format(n);

const STATUS_BADGE: Record<string, string> = {
  OPERATING: "bg-green-100 text-green-800 border-green-200",
  BUILDOUT: "bg-blue-100 text-blue-800 border-blue-200",
  PROVISIONING: "bg-yellow-100 text-yellow-800 border-yellow-200",
  PAUSED: "bg-gray-100 text-gray-800 border-gray-200",
  ARCHIVED: "bg-red-100 text-red-800 border-red-200",
};

const HUB_LINKS = [
  { href: "financials", label: "Financials", icon: DollarSign, desc: "P&L, daily summary, revenue" },
  { href: "sales", label: "Sales", icon: Receipt, desc: "Transaction history" },
  { href: "expenses", label: "Expenses", icon: CreditCard, desc: "Manage expenses" },
  { href: "analytics", label: "Analytics", icon: BarChart3, desc: "Charts & benchmarks" },
  { href: "investors", label: "Investors", icon: Users, desc: "Ownership & distributions" },
] as const;

export default function RestaurantOverviewPage({ params }: { params: { restaurantId: string } }) {
  const { restaurantId } = params;

  const { data, isLoading } = useQuery({
    queryKey: ["restaurant", restaurantId],
    queryFn: async () => {
      const res = await fetch(`/api/restaurants/${restaurantId}`, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to load restaurant");
      return res.json();
    },
  });

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-24">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  const restaurant = data?.restaurant;
  const pnl = data?.pnl;

  if (!restaurant) {
    return (
      <div className="rounded-lg border border-destructive/50 bg-destructive/10 p-6 text-center text-destructive">
        Restaurant not found.
      </div>
    );
  }

  const statusBadge = STATUS_BADGE[restaurant.status] ?? "bg-gray-100 text-gray-800";

  return (
    <div className="space-y-6">
      <div>
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-lg bg-primary/10">
            <Utensils className="h-6 w-6 text-primary" />
          </div>
          <div>
            <h1 className="text-2xl font-semibold tracking-tight">{restaurant.name}</h1>
            <p className="text-muted-foreground">{restaurant.location}</p>
          </div>
          <Badge variant="outline" className={statusBadge}>
            {restaurant.status}
          </Badge>
        </div>
      </div>

      {(restaurant.status === "OPERATING" || restaurant.status === "PAUSED") && pnl && (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
          <Card>
            <CardHeader className="pb-1 pt-4 px-4">
              <CardTitle className="text-xs font-medium text-muted-foreground uppercase">MTD Revenue</CardTitle>
            </CardHeader>
            <CardContent className="px-4 pb-4">
              <p className="text-2xl font-bold text-green-600">{fmt(pnl.totalRevenue)}</p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-1 pt-4 px-4">
              <CardTitle className="text-xs font-medium text-muted-foreground uppercase">MTD Net Profit</CardTitle>
            </CardHeader>
            <CardContent className="px-4 pb-4">
              <p className={`text-2xl font-bold ${pnl.netProfit >= 0 ? "text-green-600" : "text-red-600"}`}>
                {fmt(pnl.netProfit)}
              </p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-1 pt-4 px-4">
              <CardTitle className="text-xs font-medium text-muted-foreground uppercase">Net Margin</CardTitle>
            </CardHeader>
            <CardContent className="px-4 pb-4">
              <p className="text-2xl font-bold">{pnl.netMarginPct.toFixed(1)}%</p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-1 pt-4 px-4">
              <CardTitle className="text-xs font-medium text-muted-foreground uppercase">RMINT Fees MTD</CardTitle>
            </CardHeader>
            <CardContent className="px-4 pb-4">
              <p className="text-2xl font-bold text-primary">{fmt(pnl.rmintPlatformFee)}</p>
            </CardContent>
          </Card>
        </div>
      )}

      <div>
        <h2 className="text-lg font-semibold mb-4">Manage Hub</h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {HUB_LINKS.map(({ href, label, icon: Icon, desc }) => (
            <Link key={href} href={`/admin/restaurants/${restaurantId}/${href}`}>
              <Card className="h-full transition-colors hover:bg-muted/50 cursor-pointer">
                <CardHeader className="flex flex-row items-center gap-4">
                  <div className="p-2 rounded-lg bg-primary/10">
                    <Icon className="h-5 w-5 text-primary" />
                  </div>
                  <div>
                    <CardTitle className="text-base">{label}</CardTitle>
                    <p className="text-sm text-muted-foreground">
                      {desc}
                    </p>
                  </div>
                </CardHeader>
              </Card>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
