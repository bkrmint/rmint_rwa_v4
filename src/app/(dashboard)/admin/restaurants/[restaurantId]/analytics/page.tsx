import React from 'react';
import { BarChartBig, LineChart, PieChart, DownloadCloud } from 'lucide-react';

export default function AnalyticsPage({ params }: { params: { restaurantId: string }}) {
  return (
    <div>
      <h1 className="text-2xl font-semibold mb-4">Analytics & Reports</h1>
      <p className="text-muted-foreground mb-6">View comprehensive analytics for restaurant ID: {params.restaurantId}</p>
      
      <div className="grid gap-6 md:grid-cols-2">
        <div className="bg-card rounded-lg border p-6 shadow-sm">
          <div className="flex items-center gap-3 mb-4">
            <BarChartBig className="h-5 w-5 text-primary" />
            <h2 className="font-medium">Token Performance</h2>
          </div>
          <div className="space-y-4">
            <div className="placeholder-content h-40 bg-muted/30 rounded animate-pulse"></div>
          </div>
        </div>
        
        <div className="bg-card rounded-lg border p-6 shadow-sm">
          <div className="flex items-center gap-3 mb-4">
            <LineChart className="h-5 w-5 text-primary" />
            <h2 className="font-medium">Investor Growth</h2>
          </div>
          <div className="space-y-4">
            <div className="placeholder-content h-40 bg-muted/30 rounded animate-pulse"></div>
          </div>
        </div>
        
        <div className="bg-card rounded-lg border p-6 shadow-sm">
          <div className="flex items-center gap-3 mb-4">
            <PieChart className="h-5 w-5 text-primary" />
            <h2 className="font-medium">Token Distribution</h2>
          </div>
          <div className="space-y-4">
            <div className="placeholder-content h-32 bg-muted/30 rounded animate-pulse"></div>
          </div>
        </div>
        
        <div className="bg-card rounded-lg border p-6 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-3">
              <DownloadCloud className="h-5 w-5 text-primary" />
              <h2 className="font-medium">Reports</h2>
            </div>
            <button className="text-xs bg-primary/10 hover:bg-primary/20 text-primary px-2 py-1 rounded">
              Generate Report
            </button>
          </div>
          <div className="space-y-4">
            <div className="placeholder-content h-32 bg-muted/30 rounded animate-pulse"></div>
          </div>
        </div>
      </div>
    </div>
  );
}
