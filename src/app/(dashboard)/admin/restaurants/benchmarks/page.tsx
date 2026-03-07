export const dynamic = "force-dynamic";

import { AdminBenchmarks } from "@/features/finance/components/AdminBenchmarks";

export default function BenchmarksPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Network Benchmarks</h1>
        <p className="text-muted-foreground mt-1">
          Compare all operating restaurants against industry performance targets.
        </p>
      </div>
      <AdminBenchmarks />
    </div>
  );
}
