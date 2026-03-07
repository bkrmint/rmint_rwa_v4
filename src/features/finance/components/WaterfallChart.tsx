"use client";

import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  Cell,
  LabelList,
} from "recharts";

interface WaterfallData {
  grossRevenue: number;
  operatingCosts: number;
  netProfit: number;
  rmintShare: number;
  reserveAmount: number;
  investorPool: number;
  highlightInvestorId?: string;
  distributions?: Array<{
    investorId: string;
    investorName: string;
    amount: number;
    ownershipPct: number;
  }>;
}

const fmt = (v: number) =>
  v >= 1000 ? `$${(v / 1000).toFixed(1)}k` : `$${v.toFixed(0)}`;

const COLORS = {
  revenue: "#6366f1",
  costs: "#ef4444",
  rmint: "#f59e0b",
  reserve: "#94a3b8",
  investor: "#22c55e",
};

export function WaterfallChart({ data }: { data: WaterfallData }) {
  const chartData = [
    { name: "Gross Revenue", value: data.grossRevenue, color: COLORS.revenue },
    { name: "Operating Costs", value: -data.operatingCosts, color: COLORS.costs },
    { name: "Net Profit", value: data.netProfit, color: COLORS.revenue },
    { name: "RMINT (30%)", value: -data.rmintShare, color: COLORS.rmint },
    { name: "Reserve (10%)", value: -data.reserveAmount, color: COLORS.reserve },
    { name: "Investor Pool", value: data.investorPool, color: COLORS.investor },
  ];

  return (
    <div className="space-y-4">
      <ResponsiveContainer width="100%" height={200}>
        <BarChart data={chartData} margin={{ top: 12, right: 8, left: 0, bottom: 0 }}>
          <XAxis dataKey="name" tick={{ fontSize: 10 }} />
          <YAxis tickFormatter={fmt} tick={{ fontSize: 11 }} width={48} />
          <Tooltip
            formatter={(v: number | string | undefined) => {
              const n = typeof v === "number" ? v : Number(v ?? 0);
              return fmt(Math.abs(n));
            }}
          />
          <Bar dataKey="value" radius={[4, 4, 0, 0]}>
            {chartData.map((entry, i) => (
              <Cell key={i} fill={entry.color} opacity={0.9} />
            ))}
            <LabelList
              dataKey="value"
              position="top"
              formatter={(v: unknown) =>
                typeof v === "number" ? fmt(Math.abs(v)) : ""
              }
              style={{ fontSize: 10, fill: "#64748b" }}
            />
          </Bar>
        </BarChart>
      </ResponsiveContainer>

      {data.distributions && data.distributions.length > 0 && (
        <div className="rounded-md border">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b bg-muted/40">
                <th className="py-2 px-3 text-left font-medium text-muted-foreground">Investor</th>
                <th className="py-2 px-3 text-right font-medium text-muted-foreground">Ownership</th>
                <th className="py-2 px-3 text-right font-medium text-muted-foreground">Distribution</th>
              </tr>
            </thead>
            <tbody>
              {data.distributions.map((d) => (
                <tr
                  key={d.investorId}
                  className={`border-b last:border-0 ${
                    d.investorId === data.highlightInvestorId
                      ? "bg-green-50 font-semibold"
                      : ""
                  }`}
                >
                  <td className="py-2 px-3">{d.investorName}</td>
                  <td className="py-2 px-3 text-right tabular-nums">
                    {(d.ownershipPct * 100).toFixed(1)}%
                  </td>
                  <td className="py-2 px-3 text-right tabular-nums text-green-700">
                    ${d.amount.toLocaleString("en-US", { minimumFractionDigits: 2 })}
                  </td>
                </tr>
              ))}
              <tr className="bg-muted/40 font-semibold">
                <td className="py-2 px-3" colSpan={2}>
                  Total Investor Pool
                </td>
                <td className="py-2 px-3 text-right tabular-nums">
                  ${data.investorPool.toLocaleString("en-US", { minimumFractionDigits: 2 })}
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
