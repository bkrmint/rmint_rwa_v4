"use client";

import { ExpenseManager } from "@/features/finance/components/ExpenseManager";

interface Props {
  params: { restaurantId: string };
}

export default function ExpensesPage({ params }: Props) {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Expenses</h1>
        <p className="text-muted-foreground mt-1">
          Log and track all operating expenses for this restaurant.
        </p>
      </div>
      <ExpenseManager restaurantId={params.restaurantId} />
    </div>
  );
}
