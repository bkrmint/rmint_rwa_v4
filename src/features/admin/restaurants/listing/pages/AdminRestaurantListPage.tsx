import React from 'react';
import { Button } from '@/components/ui/button';
import { useAdminRestaurantList } from '../hooks/useAdminRestaurantList';
import RestaurantListItem from '../components/RestaurantListItem';
import Link from 'next/link';

export const AdminRestaurantListPage: React.FC = () => {
  const { restaurants, isLoading, error, totalPages, currentPage } = useAdminRestaurantList();

  if (isLoading) {
    return <div className="p-8 text-center">Loading restaurants...</div>;
  }

  if (error) {
    return <div className="p-8 text-center text-red-500">Error: {error.message}</div>;
  }

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold">Restaurants</h1>
        <Link href="/admin/restaurants/new-tokenization/step1">
          <Button>New Tokenization</Button>
        </Link>
      </div>

      {restaurants.length === 0 ? (
        <div className="text-center p-8 border rounded-lg bg-gray-50">
          <p className="text-gray-500">No restaurants found.</p>
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {restaurants.map((restaurant) => (
            <Link 
              href={`/admin/restaurants/${restaurant.id}`} 
              key={restaurant.id}
            >
              <RestaurantListItem restaurant={restaurant} />
            </Link>
          ))}
        </div>
      )}

      {totalPages > 1 && (
        <div className="flex justify-center mt-6">
          <div className="flex space-x-2">
            {Array.from({ length: totalPages }).map((_, i) => (
              <Button
                key={i}
                variant={currentPage === i + 1 ? "default" : "outline"}
                size="sm"
                // Add pagination logic here
              >
                {i + 1}
              </Button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminRestaurantListPage;
