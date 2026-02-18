import React from 'react';
import { Banknote, PieChart, ArrowDownUp } from 'lucide-react';

export default function PayoutsPage({ params }: { params: { restaurantId: string }}) {
  return (
    <div>
      <h1 className="text-2xl font-semibold mb-4">Payouts & Financials</h1>
      <p className="text-muted-foreground mb-6">Manage financial operations for restaurant ID: {params.restaurantId}</p>
      
      <div className="grid gap-6 md:grid-cols-2">
        <div className="bg-card rounded-lg border p-6 shadow-sm">
          <div className="flex items-center gap-3 mb-4">
            <Banknote className="h-5 w-5 text-primary" />
            <h2 className="font-medium">Recent Payouts</h2>
          </div>
          <div className="space-y-4">
            <div className="placeholder-content h-24 bg-muted/30 rounded animate-pulse"></div>
          </div>
        </div>
        
        <div className="bg-card rounded-lg border p-6 shadow-sm">
          <div className="flex items-center gap-3 mb-4">
            <PieChart className="h-5 w-5 text-primary" />
            <h2 className="font-medium">Financial Overview</h2>
          </div>
          <div className="space-y-4">
            <div className="placeholder-content h-24 bg-muted/30 rounded animate-pulse"></div>
          </div>
        </div>
        
        <div className="bg-card rounded-lg border p-6 shadow-sm col-span-2">
          <div className="flex items-center gap-3 mb-4">
            <ArrowDownUp className="h-5 w-5 text-primary" />
            <h2 className="font-medium">Transaction History</h2>
          </div>
          <div className="space-y-4">
            <div className="placeholder-content h-32 bg-muted/30 rounded animate-pulse"></div>
          </div>
        </div>
      </div>
    </div>
  );
}
