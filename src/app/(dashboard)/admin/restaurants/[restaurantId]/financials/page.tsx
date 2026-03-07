"use client";

import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { DailySummary } from "@/features/finance/components/DailySummary";
import { PnLView } from "@/features/finance/components/PnLView";

interface Props {
  params: { restaurantId: string };
}

export default function FinancialsPage({ params }: Props) {
  const { restaurantId } = params;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Financial Overview</h1>
        <p className="text-muted-foreground mt-1">
          Daily snapshot, month-to-date metrics, and full profit & loss statement.
        </p>
      </div>

      <Tabs defaultValue="home">
        <TabsList>
          <TabsTrigger value="home">Home</TabsTrigger>
          <TabsTrigger value="pnl">P&L Statement</TabsTrigger>
        </TabsList>
        <TabsContent value="home" className="mt-6">
          <DailySummary restaurantId={restaurantId} />
        </TabsContent>
        <TabsContent value="pnl" className="mt-6">
          <PnLView restaurantId={restaurantId} />
        </TabsContent>
      </Tabs>
    </div>
  );
}
