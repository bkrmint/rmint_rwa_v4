import React from 'react';
import { RMOTContract } from '@/features/restaurant-hub/components';

export default function RmotSettingsPage({ params }: { params: { restaurantId: string }}) {
  // In a real app, this data would come from an API call using the restaurantId
  const restaurantData = {
    name: "Sunset Grill",
    contractAddress: "0xRhuc6ENq4xAddsS4a8...",
  };

  return (
    <div>
      <RMOTContract 
        restaurantId={params.restaurantId}
        restaurantName={restaurantData.name}
        contractAddress={restaurantData.contractAddress}
        network="Polygon"
      />
    </div>
  );
}
