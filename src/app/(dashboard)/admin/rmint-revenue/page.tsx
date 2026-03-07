export const dynamic = "force-dynamic";

import { AdminRmintRevenue } from "@/features/finance/components/AdminRmintRevenue";

export default function RmintRevenuePage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">RMINT Revenue</h1>
        <p className="text-muted-foreground mt-1">
          Platform fee revenue across the entire restaurant network.
        </p>
      </div>
      <AdminRmintRevenue />
    </div>
  );
}
