export const dynamic = "force-dynamic";

import { AdminDistributionQueue } from "@/features/finance/components/AdminDistributionQueue";

export default function DistributionQueuePage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Distribution Queue</h1>
        <p className="text-muted-foreground mt-1">
          Review and approve investor distributions across all restaurants.
        </p>
      </div>
      <AdminDistributionQueue />
    </div>
  );
}
