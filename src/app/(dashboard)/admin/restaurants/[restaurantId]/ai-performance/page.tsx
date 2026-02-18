import React from 'react';
import { BrainCircuit, TrendingUp, BarChart, LineChart } from 'lucide-react';

export default function AIPerformancePage({ params }: { params: { restaurantId: string }}) {
  return (
    <div>
      <h1 className="text-2xl font-semibold mb-4">AI Performance</h1>
      <p className="text-muted-foreground mb-6">Monitor AI-driven insights for restaurant ID: {params.restaurantId}</p>
      
      <div className="grid gap-6 md:grid-cols-2">
        <div className="bg-card rounded-lg border p-6 shadow-sm">
          <div className="flex items-center gap-3 mb-4">
            <BrainCircuit className="h-5 w-5 text-primary" />
            <h2 className="font-medium">AI Model Performance</h2>
          </div>
          <div className="space-y-4">
            <div className="placeholder-content h-24 bg-muted/30 rounded animate-pulse"></div>
          </div>
        </div>
        
        <div className="bg-card rounded-lg border p-6 shadow-sm">
          <div className="flex items-center gap-3 mb-4">
            <TrendingUp className="h-5 w-5 text-primary" />
            <h2 className="font-medium">Prediction Accuracy</h2>
          </div>
          <div className="space-y-4">
            <div className="placeholder-content h-24 bg-muted/30 rounded animate-pulse"></div>
          </div>
        </div>
        
        <div className="bg-card rounded-lg border p-6 shadow-sm">
          <div className="flex items-center gap-3 mb-4">
            <LineChart className="h-5 w-5 text-primary" />
            <h2 className="font-medium">Trend Analysis</h2>
          </div>
          <div className="space-y-4">
            <div className="placeholder-content h-24 bg-muted/30 rounded animate-pulse"></div>
          </div>
        </div>
        
        <div className="bg-card rounded-lg border p-6 shadow-sm">
          <div className="flex items-center gap-3 mb-4">
            <BarChart className="h-5 w-5 text-primary" />
            <h2 className="font-medium">AI Health Scores</h2>
          </div>
          <div className="space-y-4">
            <div className="placeholder-content h-24 bg-muted/30 rounded animate-pulse"></div>
          </div>
        </div>
      </div>
    </div>
  );
}
