import React from 'react';
import { SlidersHorizontal, Building2, MapPin, Image, UserCog } from 'lucide-react';

export default function RestaurantSettingsPage({ params }: { params: { restaurantId: string }}) {
  return (
    <div>
      <h1 className="text-2xl font-semibold mb-4">Restaurant Settings</h1>
      <p className="text-muted-foreground mb-6">Manage settings for restaurant ID: {params.restaurantId}</p>
      
      <div className="space-y-6">
        <div className="bg-card rounded-lg border p-6 shadow-sm">
          <div className="flex items-center gap-3 mb-4">
            <Building2 className="h-5 w-5 text-primary" />
            <h2 className="font-medium">Restaurant Profile</h2>
          </div>
          <div className="space-y-4">
            <div className="placeholder-content h-32 bg-muted/30 rounded animate-pulse"></div>
          </div>
        </div>
        
        <div className="grid gap-6 md:grid-cols-2">
          <div className="bg-card rounded-lg border p-6 shadow-sm">
            <div className="flex items-center gap-3 mb-4">
              <Image className="h-5 w-5 text-primary" />
              <h2 className="font-medium">Media & Branding</h2>
            </div>
            <div className="space-y-4">
              <div className="placeholder-content h-24 bg-muted/30 rounded animate-pulse"></div>
            </div>
          </div>
          
          <div className="bg-card rounded-lg border p-6 shadow-sm">
            <div className="flex items-center gap-3 mb-4">
              <MapPin className="h-5 w-5 text-primary" />
              <h2 className="font-medium">Location Details</h2>
            </div>
            <div className="space-y-4">
              <div className="placeholder-content h-24 bg-muted/30 rounded animate-pulse"></div>
            </div>
          </div>
          
          <div className="bg-card rounded-lg border p-6 shadow-sm col-span-2">
            <div className="flex items-center gap-3 mb-4">
              <UserCog className="h-5 w-5 text-primary" />
              <h2 className="font-medium">Access Management</h2>
            </div>
            <div className="space-y-4">
              <div className="placeholder-content h-24 bg-muted/30 rounded animate-pulse"></div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
