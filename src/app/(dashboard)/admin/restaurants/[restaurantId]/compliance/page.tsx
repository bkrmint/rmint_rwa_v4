import React from 'react';
import { Gavel, CheckCircle, AlertCircle, FileText } from 'lucide-react';

export default function CompliancePage({ params }: { params: { restaurantId: string }}) {
  return (
    <div>
      <h1 className="text-2xl font-semibold mb-4">Compliance (Local)</h1>
      <p className="text-muted-foreground mb-6">Manage local compliance requirements for restaurant ID: {params.restaurantId}</p>
      
      <div className="grid gap-6 md:grid-cols-2">
        <div className="bg-card rounded-lg border p-6 shadow-sm">
          <div className="flex items-center gap-3 mb-4">
            <CheckCircle className="h-5 w-5 text-green-500" />
            <h2 className="font-medium">Compliance Status</h2>
          </div>
          <div className="space-y-4">
            <div className="placeholder-content h-24 bg-muted/30 rounded animate-pulse"></div>
          </div>
        </div>
        
        <div className="bg-card rounded-lg border p-6 shadow-sm">
          <div className="flex items-center gap-3 mb-4">
            <AlertCircle className="h-5 w-5 text-amber-500" />
            <h2 className="font-medium">Pending Requirements</h2>
          </div>
          <div className="space-y-4">
            <div className="placeholder-content h-24 bg-muted/30 rounded animate-pulse"></div>
          </div>
        </div>
        
        <div className="bg-card rounded-lg border p-6 shadow-sm col-span-2">
          <div className="flex items-center gap-3 mb-4">
            <FileText className="h-5 w-5 text-primary" />
            <h2 className="font-medium">Compliance Documentation</h2>
          </div>
          <div className="space-y-4">
            <div className="placeholder-content h-32 bg-muted/30 rounded animate-pulse"></div>
          </div>
        </div>
      </div>
    </div>
  );
}
