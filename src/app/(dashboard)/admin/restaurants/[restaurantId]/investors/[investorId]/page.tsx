"use client";

import { useQuery } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ArrowLeft } from "lucide-react";
import { InvestmentSummary } from "@/features/finance/components/InvestmentSummary";
import { RevenueChart } from "@/features/finance/components/RevenueChart";
import { WaterfallChart } from "@/features/finance/components/WaterfallChart";

interface InvestorDetail {
  investor: {
    investorId: string;
    investorName: string;
    tokenBalance: string;
    ownershipPct: string;
    totalInvested: string;
    totalDistributed: string;
    lastDistributionDate?: string | null;
  };
  distributions: Array<{
    id: string;
    period: string;
    status: string;
    grossRevenue: string;
    operatingCosts: string;
    netProfit: string;
    rmintShare: string;
    investorPool: string;
    distributionsList: unknown;
    onChainTxHash?: string | null;
    createdAt: string;
  }>;
  roi: number;
  annualizedRoi: number;
  chartData: Array<{ month: string; revenue: number; netProfit: number; margin: number }>;
}

interface Props {
  params: { restaurantId: string; investorId: string };
}

export default function InvestorDetailPage({ params }: Props) {
  const { restaurantId, investorId } = params;
  const router = useRouter();

  const { data, isLoading } = useQuery<InvestorDetail>({
    queryKey: ["finance", "investor-detail", restaurantId, investorId],
    queryFn: async () => {
      const res = await fetch(
        `/api/finance/restaurants/${restaurantId}/investors/${investorId}`
      );
      if (!res.ok) throw new Error("Failed to load investor");
      return res.json();
    },
  });

  if (isLoading) {
    return (
      <div className="space-y-4 animate-pulse">
        <div className="h-8 w-48 bg-muted rounded" />
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="h-24 bg-muted rounded-lg" />
          ))}
        </div>
        <div className="h-48 bg-muted rounded-lg" />
      </div>
    );
  }

  if (!data) return null;

  const { investor, distributions, roi, annualizedRoi, chartData } = data;

  // Most recent distribution for waterfall view
  const latestDist = distributions[0];
  const distList = latestDist
    ? (latestDist.distributionsList as Array<{
        investorId: string;
        investorName: string;
        amount: number;
        ownershipPct: number;
      }>) ?? []
    : [];

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <Button
          variant="ghost"
          size="sm"
          onClick={() => router.push(`/admin/restaurants/${restaurantId}/investors`)}
        >
          <ArrowLeft className="h-4 w-4 mr-1" />
          All Investors
        </Button>
      </div>

      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">{investor.investorName}</h1>
          <p className="text-muted-foreground mt-1">
            {(Number(investor.ownershipPct) * 100).toFixed(1)}% ownership ·{" "}
            {Number(investor.tokenBalance).toLocaleString()} SPV tokens
          </p>
        </div>
        <span
          className={`text-2xl font-bold ${roi >= 0 ? "text-green-600" : "text-red-600"}`}
        >
          {roi.toFixed(1)}% ROI
        </span>
      </div>

      <Tabs defaultValue="investment">
        <TabsList>
          <TabsTrigger value="investment">My Investment</TabsTrigger>
          <TabsTrigger value="performance">Restaurant Performance</TabsTrigger>
          <TabsTrigger value="waterfall">Waterfall</TabsTrigger>
        </TabsList>

        <TabsContent value="investment" className="mt-6">
          <InvestmentSummary
            investor={investor}
            distributions={distributions}
            investorId={investorId}
            roi={roi}
            annualizedRoi={annualizedRoi}
          />
        </TabsContent>

        <TabsContent value="performance" className="mt-6">
          <div className="space-y-6">
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
              {[
                {
                  label: "Trailing Revenue",
                  value: `$${(chartData.reduce((s, d) => s + d.revenue, 0) / 1000).toFixed(0)}k`,
                  sub: "6-month total",
                },
                {
                  label: "Avg Net Margin",
                  value: `${(chartData.reduce((s, d) => s + d.margin, 0) / (chartData.length || 1)).toFixed(1)}%`,
                  sub: "6-month average",
                },
                {
                  label: "Best Month",
                  value: `$${(Math.max(...chartData.map((d) => d.revenue), 0) / 1000).toFixed(0)}k`,
                  sub: "peak revenue",
                },
                {
                  label: "Your Ownership",
                  value: `${(Number(investor.ownershipPct) * 100).toFixed(1)}%`,
                  sub: "of restaurant SPV",
                },
              ].map((m) => (
                <Card key={m.label}>
                  <CardContent className="pt-4 pb-3 px-4">
                    <p className="text-xs text-muted-foreground uppercase tracking-wide">{m.label}</p>
                    <p className="text-xl font-bold mt-1">{m.value}</p>
                    <p className="text-xs text-muted-foreground">{m.sub}</p>
                  </CardContent>
                </Card>
              ))}
            </div>

            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm">6-Month Revenue & Profitability</CardTitle>
              </CardHeader>
              <CardContent>
                <RevenueChart data={chartData} />
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="waterfall" className="mt-6">
          {latestDist ? (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-semibold">Distribution Waterfall — {latestDist.period}</h3>
                <span
                  className={`text-xs px-2 py-0.5 rounded-full font-medium border ${
                    latestDist.status === "DISTRIBUTED"
                      ? "bg-green-50 text-green-700 border-green-200"
                      : "bg-blue-50 text-blue-700 border-blue-200"
                  }`}
                >
                  {latestDist.status}
                </span>
              </div>
              <Card>
                <CardContent className="pt-4">
                  <WaterfallChart
                    data={{
                      grossRevenue: Number(latestDist.grossRevenue),
                      operatingCosts: Number(latestDist.operatingCosts),
                      netProfit: Number(latestDist.netProfit),
                      rmintShare: Number(latestDist.rmintShare),
                      reserveAmount: Number(latestDist.netProfit) * 0.1,
                      investorPool: Number(latestDist.investorPool),
                      highlightInvestorId: investorId,
                      distributions: distList,
                    }}
                  />
                </CardContent>
              </Card>
            </div>
          ) : (
            <Card>
              <CardContent className="py-12 text-center text-muted-foreground text-sm">
                No distributions computed yet.
              </CardContent>
            </Card>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}
