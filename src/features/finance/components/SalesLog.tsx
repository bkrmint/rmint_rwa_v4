"use client";

import { useQuery } from "@tanstack/react-query";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";

const fmt = (n: number | string) =>
  new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(Number(n));

const PAYMENT_VARIANT: Record<string, string> = {
  CARD: "bg-blue-50 text-blue-700 border-blue-200",
  RMUSD: "bg-purple-50 text-purple-700 border-purple-200",
  CRYPTO_OTHER: "bg-orange-50 text-orange-700 border-orange-200",
  CASH: "bg-gray-50 text-gray-700 border-gray-200",
};

interface Sale {
  id: string;
  orderDate: string;
  items: Array<{ name: string; quantity: number }>;
  subtotal: string;
  tax: string;
  tip: string;
  total: string;
  paymentMethod: string;
}

interface Props {
  restaurantId: string;
}

export function SalesLog({ restaurantId }: Props) {
  const { data, isLoading } = useQuery<{ sales: Sale[] }>({
    queryKey: ["finance", "sales", restaurantId],
    queryFn: async () => {
      const res = await fetch(`/api/finance/restaurants/${restaurantId}/sales?limit=100`);
      if (!res.ok) throw new Error("Failed to load sales");
      return res.json();
    },
  });

  const sales = data?.sales ?? [];

  if (isLoading) {
    return (
      <div className="space-y-3 animate-pulse">
        <div className="h-8 bg-muted rounded" />
        {Array.from({ length: 5 }).map((_, i) => (
          <div key={i} className="h-10 bg-muted rounded" />
        ))}
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-sm font-semibold">Sales Log</h2>
        <p className="text-xs text-muted-foreground">{sales.length} records</p>
      </div>

      {sales.length === 0 && (
        <p className="text-sm text-muted-foreground py-8 text-center">
          No sales recorded yet.
        </p>
      )}

      {sales.length > 0 && (
        <div className="rounded-md border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Date</TableHead>
                <TableHead>Items</TableHead>
                <TableHead className="text-right">Subtotal</TableHead>
                <TableHead className="text-right">Tax</TableHead>
                <TableHead className="text-right">Tip</TableHead>
                <TableHead className="text-right">Total</TableHead>
                <TableHead>Payment</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {sales.map((s) => (
                <TableRow key={s.id}>
                  <TableCell className="text-xs text-muted-foreground whitespace-nowrap">
                    {new Date(s.orderDate).toLocaleString()}
                  </TableCell>
                  <TableCell className="text-sm max-w-[200px] truncate">
                    {s.items.map((i) => `${i.name} x${i.quantity}`).join(", ")}
                  </TableCell>
                  <TableCell className="text-right text-sm">{fmt(s.subtotal)}</TableCell>
                  <TableCell className="text-right text-sm">{fmt(s.tax)}</TableCell>
                  <TableCell className="text-right text-sm">{fmt(s.tip)}</TableCell>
                  <TableCell className="text-right text-sm font-medium">{fmt(s.total)}</TableCell>
                  <TableCell>
                    <span
                      className={`text-xs font-medium px-1.5 py-0.5 rounded border ${PAYMENT_VARIANT[s.paymentMethod] ?? "bg-gray-50 text-gray-700"}`}
                    >
                      {s.paymentMethod}
                    </span>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}
    </div>
  );
}
