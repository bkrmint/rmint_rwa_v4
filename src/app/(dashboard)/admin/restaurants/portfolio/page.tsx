// Skip static generation for this page
export const dynamic = "force-dynamic";

import React from 'react';
import ListOfRestaurants from '@/features/restaurant-onboarding/components/ListOfRestaurants';

export default function RestaurantsPage() {
  return (
    <div className="container mx-auto py-10">
      <ListOfRestaurants />
    </div>
  );
}