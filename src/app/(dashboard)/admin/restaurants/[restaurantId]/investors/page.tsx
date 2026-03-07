"use client";

import { useQuery } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { Card, CardContent } from "@/components/ui/card";
import { TrendingUp, Users } from "lucide-react";

const fmt = (n: number | string) =>
  new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(Number(n));

interface InvestorRecord {
  id: string;
  investorId: string;
  investorName: string;
  tokenBalance: string;
  ownershipPct: string;
  totalInvested: string;
  totalDistributed: string;
}

interface Props {
  params: { restaurantId: string };
}

export default function InvestorsPage({ params }: Props) {
  const router = useRouter();
  const { restaurantId } = params;

  const { data, isLoading } = useQuery<{ investors: InvestorRecord[] }>({
    queryKey: ["finance", "investors", restaurantId],
    queryFn: async () => {
      const res = await fetch(`/api/finance/restaurants/${restaurantId}/investors`);
      if (!res.ok) throw new Error("Failed to load investors");
      return res.json();
    },
  });

  const investors = data?.investors ?? [];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Investors</h1>
        <p className="text-muted-foreground mt-1">
          SPV token holders and their distribution history.
        </p>
      </div>

      {isLoading && (
        <div className="grid gap-4 sm:grid-cols-2 animate-pulse">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="h-32 bg-muted rounded-lg" />
          ))}
        </div>
      )}

      {!isLoading && investors.length === 0 && (
        <Card>
          <CardContent className="py-12 text-center text-muted-foreground">
            <Users className="h-8 w-8 mx-auto mb-3 opacity-40" />
            <p className="text-sm">No investors yet for this restaurant.</p>
          </CardContent>
        </Card>
      )}

      {investors.length > 0 && (
        <div className="grid gap-4 sm:grid-cols-2">
          {investors.map((inv) => {
            const totalInvested = Number(inv.totalInvested);
            const totalDist = Number(inv.totalDistributed);
            const roi = totalInvested > 0
              ? ((totalDist - totalInvested) / totalInvested) * 100
              : 0;
            const ownershipPct = (Number(inv.ownershipPct) * 100).toFixed(2);

            return (
              <Card
                key={inv.id}
                className="cursor-pointer hover:shadow-md transition-shadow"
                onClick={() =>
                  router.push(
                    `/admin/restaurants/${restaurantId}/investors/${inv.investorId}`
                  )
                }
              >
                <CardContent className="pt-5 pb-5">
                  <div className="flex items-start justify-between">
                    <div>
                      <p className="font-semibold">{inv.investorName}</p>
                      <p className="text-xs text-muted-foreground mt-0.5">
                        {ownershipPct}% ownership · {Number(inv.tokenBalance).toLocaleString()} tokens
                      </p>
                    </div>
                    <span
                      className={`flex items-center gap-1 text-sm font-semibold ${
                        roi >= 0 ? "text-green-600" : "text-red-600"
                      }`}
                    >
                      <TrendingUp className="h-4 w-4" />
                      {roi.toFixed(1)}% ROI
                    </span>
                  </div>
                  <div className="mt-4 grid grid-cols-2 gap-2 text-sm">
                    <div>
                      <p className="text-xs text-muted-foreground">Invested</p>
                      <p className="font-medium">{fmt(inv.totalInvested)}</p>
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground">Distributed</p>
                      <p className="font-medium text-green-600">{fmt(inv.totalDistributed)}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
