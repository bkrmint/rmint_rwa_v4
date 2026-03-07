"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

const fmt = (n: number) =>
  new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(n);

interface Investor {
  investorName: string;
  tokenBalance: string;
  ownershipPct: string;
  totalInvested: string;
  totalDistributed: string;
  lastDistributionDate?: string | null;
}

interface Distribution {
  id: string;
  period: string;
  status: string;
  investorPool: string;
  distributionsList: unknown;
  onChainTxHash?: string | null;
  createdAt: string;
}

interface Props {
  investor: Investor;
  distributions: Distribution[];
  investorId: string;
  roi: number;
  annualizedRoi: number;
}

export function InvestmentSummary({
  investor,
  distributions,
  investorId,
  roi,
  annualizedRoi,
}: Props) {
  const totalInvested = Number(investor.totalInvested);
  const totalDist = Number(investor.totalDistributed);
  const tokenBalance = Number(investor.tokenBalance);
  const ownershipPct = Number(investor.ownershipPct);

  const pastDist = distributions.filter((d) => d.status === "DISTRIBUTED");

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        {[
          { label: "Tokens Held", value: tokenBalance.toLocaleString(), sub: "SPV tokens" },
          { label: "Ownership", value: `${(ownershipPct * 100).toFixed(1)}%`, sub: "of restaurant SPV" },
          { label: "Total Invested", value: fmt(totalInvested), sub: "capital deployed" },
          { label: "Total Received", value: fmt(totalDist), sub: "distributions to date" },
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
          <CardTitle className="text-sm">Return Summary</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 gap-6 sm:grid-cols-3">
            <div>
              <p className="text-xs text-muted-foreground">Total ROI</p>
              <p className={`text-3xl font-bold mt-1 ${roi >= 0 ? "text-green-600" : "text-red-600"}`}>
                {roi.toFixed(1)}%
              </p>
              <p className="text-xs text-muted-foreground">since investment</p>
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Annualized Return</p>
              <p
                className={`text-3xl font-bold mt-1 ${annualizedRoi >= 0 ? "text-green-600" : "text-red-600"}`}
              >
                {annualizedRoi.toFixed(1)}%
              </p>
              <p className="text-xs text-muted-foreground">estimated annual</p>
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Cash-on-Cash</p>
              <p className="text-3xl font-bold mt-1">
                {totalInvested > 0 ? ((totalDist / totalInvested) * 100).toFixed(1) : "0.0"}%
              </p>
              <p className="text-xs text-muted-foreground">distributions / invested</p>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-sm">Distribution History</CardTitle>
        </CardHeader>
        <CardContent>
          {pastDist.length === 0 ? (
            <p className="text-sm text-muted-foreground py-4 text-center">
              No distributions yet.
            </p>
          ) : (
            <div className="divide-y">
              {pastDist.map((dist) => {
                const distList = dist.distributionsList as Array<{
                  investorId: string;
                  amount: number;
                }>;
                const myAmount = distList?.find((d) => d.investorId === investorId)?.amount ?? 0;
                return (
                  <div key={dist.id} className="py-3 flex items-center justify-between text-sm">
                    <div>
                      <p className="font-medium">{dist.period}</p>
                      {dist.onChainTxHash && (
                        <p className="text-xs text-muted-foreground font-mono mt-0.5">
                          {dist.onChainTxHash.slice(0, 18)}…
                        </p>
                      )}
                    </div>
                    <div className="text-right">
                      <p className="font-semibold text-green-600">{fmt(myAmount)}</p>
                      <p className="text-xs text-muted-foreground">{dist.status.toLowerCase()}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>

      {investor.lastDistributionDate && (
        <p className="text-xs text-muted-foreground text-center">
          Last distribution:{" "}
          {new Date(investor.lastDistributionDate).toLocaleDateString()}
        </p>
      )}
    </div>
  );
}
