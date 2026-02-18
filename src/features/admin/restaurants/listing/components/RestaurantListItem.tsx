import React from 'react';
import { Restaurant } from '../types';

interface RestaurantListItemProps {
  restaurant: Restaurant;
}

export const RestaurantListItem: React.FC<RestaurantListItemProps> = ({ restaurant }) => {
  return (
    <div className="p-4 border rounded-lg shadow-sm hover:shadow-md transition-shadow">
      <div className="flex justify-between items-start">
        <div>
          <h3 className="text-lg font-semibold">{restaurant.name}</h3>
          <p className="text-sm text-gray-600">{restaurant.location}</p>
        </div>
        {restaurant.tokenizationStatus && (
          <div className="px-2 py-1 text-xs rounded-full bg-green-100 text-green-800">
            {restaurant.tokenizationStatus}
          </div>
        )}
      </div>
      <div className="mt-2">
        <span className="text-sm text-gray-500">ID: {restaurant.id}</span>
      </div>
    </div>
  );
};

export default RestaurantListItem;
