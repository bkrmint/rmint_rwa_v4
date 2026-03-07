"use client";

import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

const fmt = (n: number) =>
  new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(n);
const pct = (n: number) => `${n.toFixed(1)}%`;

interface PnLData {
  totalRevenue: number;
  totalCOGS: number;
  grossProfit: number;
  totalOpEx: number;
  netProfit: number;
  foodSales: number;
  beverageSales: number;
  otherSales: number;
  cateringRevenue: number;
  foodCost: number;
  beverageCost: number;
  packagingSupplies: number;
  creatorRoyaltyPayouts: number;
  waste: number;
  salariesWages: number;
  payrollTaxes: number;
  benefits: number;
  rent: number;
  utilities: number;
  insurance: number;
  marketingLocal: number;
  marketingPlatform: number;
  technology: number;
  rmintPlatformFee: number;
  repairsMaintenance: number;
  professionalServices: number;
  miscellaneous: number;
  foodCostPct: number;
  laborCostPct: number;
  primeCostPct: number;
  netMarginPct: number;
}

interface LineProps {
  label: string;
  value: number;
  indent?: boolean;
  bold?: boolean;
  highlight?: "green" | "red";
  pctValue?: number;
}

function Line({ label, value, indent, bold, highlight, pctValue }: LineProps) {
  const color =
    highlight === "green"
      ? "text-green-600"
      : highlight === "red"
      ? "text-red-600"
      : "";

  return (
    <div
      className={`flex items-center justify-between py-1.5 border-b last:border-0 text-sm ${
        bold ? "font-semibold" : ""
      } ${indent ? "pl-4 text-muted-foreground" : ""}`}
    >
      <span>{label}</span>
      <div className="flex items-center gap-4">
        {pctValue !== undefined && (
          <span className="text-xs text-muted-foreground w-12 text-right">{pct(pctValue)}</span>
        )}
        <span className={`w-28 text-right tabular-nums ${color}`}>{fmt(value)}</span>
      </div>
    </div>
  );
}

interface Props {
  restaurantId: string;
}

export function PnLView({ restaurantId }: Props) {
  const { data: pnl, isLoading } = useQuery<PnLData>({
    queryKey: ["finance", "pnl", restaurantId],
    queryFn: async () => {
      const res = await fetch(`/api/finance/restaurants/${restaurantId}/pnl`);
      if (!res.ok) throw new Error("Failed to load P&L");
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
        <div className="h-80 bg-muted rounded-lg" />
      </div>
    );
  }

  if (!pnl) return null;

  const now = new Date();
  const monthName = now.toLocaleString("default", { month: "long", year: "numeric" });

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-sm font-semibold">Profit & Loss Statement</h2>
        <span className="text-xs text-muted-foreground">{monthName} (MTD)</span>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-4">
        {[
          {
            label: "Food Cost %",
            value: `${pnl.foodCostPct.toFixed(1)}%`,
            target: "25–30%",
            ok: pnl.foodCostPct <= 30,
          },
          {
            label: "Labor Cost %",
            value: `${pnl.laborCostPct.toFixed(1)}%`,
            target: "25–30%",
            ok: pnl.laborCostPct <= 30,
          },
          {
            label: "Prime Cost %",
            value: `${pnl.primeCostPct.toFixed(1)}%`,
            target: "55–60%",
            ok: pnl.primeCostPct <= 60,
          },
          {
            label: "Net Margin",
            value: `${pnl.netMarginPct.toFixed(1)}%`,
            target: "18–25%",
            ok: pnl.netMarginPct >= 18,
          },
        ].map((m) => (
          <Card key={m.label}>
            <CardContent className="pt-4 pb-3 px-4">
              <p className="text-xs text-muted-foreground">{m.label}</p>
              <p className={`text-2xl font-bold mt-1 ${m.ok ? "text-green-600" : "text-red-600"}`}>
                {m.value}
              </p>
              <p className="text-xs text-muted-foreground">target {m.target}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-sm">Full P&L</CardTitle>
        </CardHeader>
        <CardContent className="px-4 pb-4">
          <div className="space-y-0">
            <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground mt-2 mb-1">
              Revenue
            </p>
            <Line label="Food Sales" value={pnl.foodSales} indent />
            <Line label="Beverage Sales" value={pnl.beverageSales} indent />
            <Line label="Other / Merchandise" value={pnl.otherSales} indent />
            <Line label="Catering Revenue" value={pnl.cateringRevenue} indent />
            <Line label="Total Revenue" value={pnl.totalRevenue} bold />

            <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground mt-4 mb-1">
              Cost of Goods Sold
            </p>
            <Line label="Food Cost" value={pnl.foodCost} indent pctValue={pnl.foodCostPct} />
            <Line label="Beverage Cost" value={pnl.beverageCost} indent />
            <Line label="Packaging & Supplies" value={pnl.packagingSupplies} indent />
            <Line label="Creator Royalty Payouts" value={pnl.creatorRoyaltyPayouts} indent />
            <Line label="Waste / Spoilage" value={pnl.waste} indent />
            <Line label="Total COGS" value={pnl.totalCOGS} bold />
            <Line
              label="Gross Profit"
              value={pnl.grossProfit}
              bold
              highlight={pnl.grossProfit >= 0 ? "green" : "red"}
            />

            <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground mt-4 mb-1">
              Operating Expenses
            </p>
            <Line label="Salaries & Wages" value={pnl.salariesWages} indent />
            <Line label="Payroll Taxes" value={pnl.payrollTaxes} indent />
            <Line label="Benefits" value={pnl.benefits} indent />
            <Line label="Rent / Lease" value={pnl.rent} indent />
            <Line label="Utilities" value={pnl.utilities} indent />
            <Line label="Insurance" value={pnl.insurance} indent />
            <Line label="Marketing - Local" value={pnl.marketingLocal} indent />
            <Line label="Marketing - Platform" value={pnl.marketingPlatform} indent />
            <Line label="Technology" value={pnl.technology} indent />
            <Line label="RMINT Platform Fee" value={pnl.rmintPlatformFee} indent />
            <Line label="Repairs & Maintenance" value={pnl.repairsMaintenance} indent />
            <Line label="Professional Services" value={pnl.professionalServices} indent />
            <Line label="Miscellaneous" value={pnl.miscellaneous} indent />
            <Line label="Total Operating Expenses" value={pnl.totalOpEx} bold />

            <div className="mt-2 pt-2 border-t-2">
              <Line
                label="NET PROFIT"
                value={pnl.netProfit}
                bold
                highlight={pnl.netProfit >= 0 ? "green" : "red"}
                pctValue={pnl.netMarginPct}
              />
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
