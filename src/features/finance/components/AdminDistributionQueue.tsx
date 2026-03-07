"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

const fmt = (n: number | string) =>
  new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(Number(n));

const STATUS_STYLE: Record<string, string> = {
  COMPUTED: "bg-blue-50 text-blue-700 border border-blue-200",
  APPROVED: "bg-yellow-50 text-yellow-700 border border-yellow-200",
  DISTRIBUTED: "bg-green-50 text-green-700 border border-green-200",
  ON_CHAIN_CONFIRMED: "bg-purple-50 text-purple-700 border border-purple-200",
};

const STATUS_LABEL: Record<string, string> = {
  COMPUTED: "Pending Review",
  APPROVED: "Approved – Pending Payout",
  DISTRIBUTED: "Distributed",
  ON_CHAIN_CONFIRMED: "On-Chain Confirmed",
};

interface DistributionRow {
  id: string;
  restaurantId: string;
  period: string;
  grossRevenue: string;
  netProfit: string;
  investorPool: string;
  status: string;
  restaurant: { name: string; location: string };
}

export function AdminDistributionQueue() {
  const router = useRouter();
  const queryClient = useQueryClient();

  const { data, isLoading } = useQuery<{ distributions: DistributionRow[] }>({
    queryKey: ["finance", "distribution-queue"],
    queryFn: async () => {
      const res = await fetch("/api/restaurants/network/distributions");
      if (!res.ok) throw new Error("Failed to load queue");
      return res.json();
    },
  });

  const approveMutation = useMutation({
    mutationFn: async ({ restaurantId, distributionId }: { restaurantId: string; distributionId: string }) => {
      const res = await fetch(
        `/api/finance/restaurants/${restaurantId}/distributions/${distributionId}/approve`,
        { method: "POST" }
      );
      if (!res.ok) throw new Error("Failed to approve");
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["finance", "distribution-queue"] }),
  });

  const distributeMutation = useMutation({
    mutationFn: async ({ restaurantId, distributionId }: { restaurantId: string; distributionId: string }) => {
      const res = await fetch(
        `/api/finance/restaurants/${restaurantId}/distributions/${distributionId}/mark-distributed`,
        { method: "POST" }
      );
      if (!res.ok) throw new Error("Failed to mark distributed");
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["finance", "distribution-queue"] }),
  });

  if (isLoading) {
    return (
      <div className="space-y-4 animate-pulse">
        <div className="flex gap-3">
          <div className="h-8 w-40 bg-muted rounded-full" />
          <div className="h-8 w-48 bg-muted rounded-full" />
        </div>
        <div className="h-64 bg-muted rounded-lg" />
      </div>
    );
  }

  const distributions = data?.distributions ?? [];
  const computed = distributions.filter((d) => d.status === "COMPUTED");
  const approved = distributions.filter((d) => d.status === "APPROVED");

  return (
    <div className="space-y-6">
      <div className="flex gap-3 flex-wrap">
        <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-blue-50 border border-blue-200 text-sm">
          <span className="w-2 h-2 rounded-full bg-blue-500" />
          <span className="font-medium text-blue-700">{computed.length}</span>
          <span className="text-blue-600">awaiting approval</span>
        </div>
        <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-yellow-50 border border-yellow-200 text-sm">
          <span className="w-2 h-2 rounded-full bg-yellow-400" />
          <span className="font-medium text-yellow-700">{approved.length}</span>
          <span className="text-yellow-600">approved – pending payout</span>
        </div>
      </div>

      {distributions.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center text-muted-foreground text-sm">
            No distributions pending approval.
          </CardContent>
        </Card>
      ) : (
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm">Distribution Queue</CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <div className="overflow-x-auto rounded-b-lg">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b bg-muted/40">
                    <th className="py-2 px-4 text-left font-medium text-muted-foreground">Restaurant</th>
                    <th className="py-2 px-4 text-left font-medium text-muted-foreground">Period</th>
                    <th className="py-2 px-4 text-right font-medium text-muted-foreground">Gross Revenue</th>
                    <th className="py-2 px-4 text-right font-medium text-muted-foreground">Net Profit</th>
                    <th className="py-2 px-4 text-right font-medium text-muted-foreground">Investor Pool</th>
                    <th className="py-2 px-4 text-left font-medium text-muted-foreground">Status</th>
                    <th className="py-2 px-4 text-left font-medium text-muted-foreground">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y">
                  {distributions.map((d) => (
                    <tr key={d.id} className="hover:bg-muted/20 transition-colors">
                      <td className="py-3 px-4">
                        <button
                          type="button"
                          className="font-medium text-left hover:underline"
                          onClick={() => router.push(`/admin/restaurants/${d.restaurantId}/financials`)}
                        >
                          {d.restaurant.name}
                        </button>
                        <p className="text-xs text-muted-foreground">{d.restaurant.location}</p>
                      </td>
                      <td className="py-3 px-4 font-medium">{d.period}</td>
                      <td className="py-3 px-4 text-right tabular-nums">{fmt(d.grossRevenue)}</td>
                      <td className="py-3 px-4 text-right tabular-nums">{fmt(d.netProfit)}</td>
                      <td className="py-3 px-4 text-right tabular-nums font-medium text-green-700">
                        {fmt(d.investorPool)}
                      </td>
                      <td className="py-3 px-4">
                        <span
                          className={`text-xs px-2 py-0.5 rounded-full font-medium ${STATUS_STYLE[d.status] ?? ""}`}
                        >
                          {STATUS_LABEL[d.status] ?? d.status}
                        </span>
                      </td>
                      <td className="py-3 px-4">
                        <div className="flex gap-2">
                          {d.status === "COMPUTED" && (
                            <Button
                              size="sm"
                              variant="outline"
                              className="h-7 text-xs"
                              disabled={approveMutation.isPending}
                              onClick={() =>
                                approveMutation.mutate({
                                  restaurantId: d.restaurantId,
                                  distributionId: d.id,
                                })
                              }
                            >
                              Approve
                            </Button>
                          )}
                          {d.status === "APPROVED" && (
                            <Button
                              size="sm"
                              className="h-7 text-xs bg-green-600 hover:bg-green-700"
                              disabled={distributeMutation.isPending}
                              onClick={() =>
                                distributeMutation.mutate({
                                  restaurantId: d.restaurantId,
                                  distributionId: d.id,
                                })
                              }
                            >
                              Mark Distributed
                            </Button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      )}

      <div className="text-xs text-muted-foreground border rounded-lg p-3 bg-muted/20">
        <span className="font-medium">On-chain settlement</span> — Once marked as Distributed,
        distributions are queued for the DeFi Protocol connector to mint and deliver SPV tokens
        on-chain. On-chain confirmation updates status to ON_CHAIN_CONFIRMED with a transaction hash.
      </div>
    </div>
  );
}
