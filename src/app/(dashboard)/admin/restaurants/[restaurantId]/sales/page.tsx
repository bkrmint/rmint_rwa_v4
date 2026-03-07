"use client";

import { SalesLog } from "@/features/finance/components/SalesLog";

interface Props {
  params: { restaurantId: string };
}

export default function SalesPage({ params }: Props) {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Sales Log</h1>
        <p className="text-muted-foreground mt-1">
          Complete transaction history for this restaurant.
        </p>
      </div>
      <SalesLog restaurantId={params.restaurantId} />
    </div>
  );
}
