"use client";

import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { PlusCircle } from "lucide-react";

const fmt = (n: number | string) =>
  new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(Number(n));

const EXPENSE_ACCOUNT_CODES = [
  "5000", "5010", "5020", "5100", "5200",
  "6000", "6010", "6020", "6030",
  "6100", "6110", "6120",
  "6200", "6210", "6300", "6310",
  "6400", "6500", "6600", "6700", "6800", "6900",
];

interface Account {
  code: string;
  name: string;
}

interface Expense {
  id: string;
  date: string;
  vendor: string;
  accountCode: string;
  description: string;
  amount: string;
  status: string;
}

interface Props {
  restaurantId: string;
}

export function ExpenseManager({ restaurantId }: Props) {
  const queryClient = useQueryClient();
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({
    accountCode: "",
    vendor: "",
    description: "",
    amount: "",
    notes: "",
  });
  const [error, setError] = useState("");

  const { data: accountsData } = useQuery<{ accounts: Account[] }>({
    queryKey: ["finance", "accounts", restaurantId],
    queryFn: async () => {
      const res = await fetch(`/api/finance/restaurants/${restaurantId}/accounts`);
      if (!res.ok) throw new Error("Failed to load accounts");
      return res.json();
    },
  });

  const { data: expensesData, isLoading } = useQuery<{ expenses: Expense[] }>({
    queryKey: ["finance", "expenses", restaurantId],
    queryFn: async () => {
      const res = await fetch(`/api/finance/restaurants/${restaurantId}/expenses?limit=100`);
      if (!res.ok) throw new Error("Failed to load expenses");
      return res.json();
    },
  });

  const createMutation = useMutation({
    mutationFn: async (body: typeof form) => {
      const res = await fetch(`/api/finance/restaurants/${restaurantId}/expenses`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          accountCode: body.accountCode,
          vendor: body.vendor,
          description: body.description,
          amount: parseFloat(body.amount),
          notes: body.notes || undefined,
        }),
      });
      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error ?? "Failed to create expense");
      }
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["finance", "expenses", restaurantId] });
      queryClient.invalidateQueries({ queryKey: ["finance", "summary", restaurantId] });
      queryClient.invalidateQueries({ queryKey: ["finance", "pnl", restaurantId] });
      setOpen(false);
      setForm({ accountCode: "", vendor: "", description: "", amount: "", notes: "" });
    },
    onError: (err: Error) => setError(err.message),
  });

  const expenseAccounts = (accountsData?.accounts ?? []).filter((a) =>
    EXPENSE_ACCOUNT_CODES.includes(a.code)
  );
  const expenses = expensesData?.expenses ?? [];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    if (!form.accountCode || !form.vendor || !form.description || !form.amount) {
      setError("All fields except notes are required.");
      return;
    }
    createMutation.mutate(form);
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-sm font-semibold">Expense Manager</h2>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button size="sm">
              <PlusCircle className="h-4 w-4 mr-1.5" />
              Add Expense
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Log Expense</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4 mt-2">
              <div className="space-y-1">
                <Label>Category</Label>
                <Select
                  value={form.accountCode}
                  onValueChange={(v) => setForm({ ...form, accountCode: v })}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select account..." />
                  </SelectTrigger>
                  <SelectContent>
                    {expenseAccounts.map((a) => (
                      <SelectItem key={a.code} value={a.code}>
                        {a.code} — {a.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-1">
                <Label>Vendor / Payee</Label>
                <Input
                  placeholder="e.g., Sysco Foods"
                  value={form.vendor}
                  onChange={(e) => setForm({ ...form, vendor: e.target.value })}
                />
              </div>

              <div className="space-y-1">
                <Label>Description</Label>
                <Input
                  placeholder="e.g., Weekly produce order"
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                />
              </div>

              <div className="space-y-1">
                <Label>Amount ($)</Label>
                <Input
                  type="number"
                  step="0.01"
                  min="0"
                  placeholder="0.00"
                  value={form.amount}
                  onChange={(e) => setForm({ ...form, amount: e.target.value })}
                />
              </div>

              <div className="space-y-1">
                <Label>Notes (optional)</Label>
                <Textarea
                  rows={2}
                  placeholder="Additional details..."
                  value={form.notes}
                  onChange={(e) => setForm({ ...form, notes: e.target.value })}
                />
              </div>

              {error && <p className="text-sm text-red-600">{error}</p>}

              <Button type="submit" className="w-full" disabled={createMutation.isPending}>
                {createMutation.isPending ? "Logging..." : "Log Expense"}
              </Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {isLoading && (
        <div className="space-y-2 animate-pulse">
          {Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="h-10 bg-muted rounded" />
          ))}
        </div>
      )}

      {!isLoading && expenses.length === 0 && (
        <p className="text-sm text-muted-foreground py-8 text-center">
          No expenses yet. Click "Add Expense" to log your first one.
        </p>
      )}

      {expenses.length > 0 && (
        <div className="rounded-md border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Date</TableHead>
                <TableHead>Vendor</TableHead>
                <TableHead>Category</TableHead>
                <TableHead>Description</TableHead>
                <TableHead className="text-right">Amount</TableHead>
                <TableHead>Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {expenses.map((exp) => {
                const account = (accountsData?.accounts ?? []).find(
                  (a) => a.code === exp.accountCode
                );
                return (
                  <TableRow key={exp.id}>
                    <TableCell className="text-xs text-muted-foreground whitespace-nowrap">
                      {new Date(exp.date).toLocaleDateString()}
                    </TableCell>
                    <TableCell className="text-sm font-medium">{exp.vendor}</TableCell>
                    <TableCell className="text-xs text-muted-foreground">
                      {account?.name ?? exp.accountCode}
                    </TableCell>
                    <TableCell className="text-sm max-w-[200px] truncate">
                      {exp.description}
                    </TableCell>
                    <TableCell className="text-right text-sm font-medium">
                      {fmt(exp.amount)}
                    </TableCell>
                    <TableCell>
                      <span
                        className={`text-xs px-1.5 py-0.5 rounded font-medium ${
                          exp.status === "PAID"
                            ? "bg-green-50 text-green-700"
                            : exp.status === "CANCELLED"
                            ? "bg-red-50 text-red-700"
                            : "bg-yellow-50 text-yellow-700"
                        }`}
                      >
                        {exp.status}
                      </span>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </div>
      )}
    </div>
  );
}
