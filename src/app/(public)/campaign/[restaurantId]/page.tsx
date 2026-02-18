'use client';

import React from 'react';
import { notFound, useParams } from 'next/navigation';
import { CampaignView } from '@/app/(public)/campaign/components/campaign-view';
import { RestaurantCampaign } from '../types/campaign';
import { sampleCampaignData } from '../data/campaign-data';

// For test: http://localhost:3000/campaign/rc-001

// This would be replaced with actual data fetching logic
const getRestaurantCampaign = (id: string): RestaurantCampaign | null => {
  // Use the imported sample data
  if (id === sampleCampaignData.id) {
    return sampleCampaignData;
  }
  // In a real app, fetch from an API based on the id
  // const response = await fetch(`/api/campaigns/${id}`);
  // const data = await response.json();
  // return data;

  return null; // Return null if no matching campaign is found
};

export default function RestaurantCampaignPage() { 
  const params = useParams();
  const restaurantId = params?.restaurantId;

  // Ensure restaurantId is a string before proceeding
  if (typeof restaurantId !== 'string') {
    // Handle cases where restaurantId might be missing or an array (though less likely here)
    console.error('Invalid restaurantId:', restaurantId);
    notFound(); // Or show a specific error
  }

  const campaign = getRestaurantCampaign(restaurantId);

  if (!campaign) {
    notFound(); // Trigger a 404 page if the campaign isn't found
  }

  return (
    <CampaignView campaign={campaign} />
  );
}

// Optional: Generate static paths if you know the campaign IDs beforehand
// export async function generateStaticParams() {
//   // Fetch all campaign IDs or use a predefined list
//   const campaignIds = ['rc-001', 'another-campaign-id']; // Example IDs
//   return campaignIds.map((id) => ({
//     restaurantId: id,
//   }));
// }
