import React from 'react';
import { UserCheck, Calendar, Clock } from 'lucide-react';

export default function ChefVestingPage({ params }: { params: { restaurantId: string }}) {
  return (
    <div>
      <h1 className="text-2xl font-semibold mb-4">Chef Vesting</h1>
      <p className="text-muted-foreground mb-6">Manage chef token vesting for restaurant ID: {params.restaurantId}</p>
      
      <div className="grid gap-6 md:grid-cols-2">
        <div className="bg-card rounded-lg border p-6 shadow-sm">
          <div className="flex items-center gap-3 mb-4">
            <UserCheck className="h-5 w-5 text-primary" />
            <h2 className="font-medium">Vesting Status</h2>
          </div>
          <div className="space-y-4">
            <div className="placeholder-content h-24 bg-muted/30 rounded animate-pulse"></div>
          </div>
        </div>
        
        <div className="bg-card rounded-lg border p-6 shadow-sm">
          <div className="flex items-center gap-3 mb-4">
            <Clock className="h-5 w-5 text-primary" />
            <h2 className="font-medium">Next Vesting Event</h2>
          </div>
          <div className="space-y-4">
            <div className="placeholder-content h-24 bg-muted/30 rounded animate-pulse"></div>
          </div>
        </div>
        
        <div className="bg-card rounded-lg border p-6 shadow-sm col-span-2">
          <div className="flex items-center gap-3 mb-4">
            <Calendar className="h-5 w-5 text-primary" />
            <h2 className="font-medium">Vesting Schedule</h2>
          </div>
          <div className="space-y-4">
            <div className="placeholder-content h-32 bg-muted/30 rounded animate-pulse"></div>
          </div>
        </div>
      </div>
    </div>
  );
}
