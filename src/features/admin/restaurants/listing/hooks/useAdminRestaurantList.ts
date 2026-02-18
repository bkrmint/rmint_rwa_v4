import { useState, useEffect } from 'react';
import { Restaurant, RestaurantListResponse } from '../types';

interface UseAdminRestaurantListProps {
  page?: number;
  limit?: number;
}

export const useAdminRestaurantList = ({ 
  page = 1, 
  limit = 10 
}: UseAdminRestaurantListProps = {}) => {
  const [restaurants, setRestaurants] = useState<Restaurant[]>([]);
  const [totalCount, setTotalCount] = useState(0);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    const fetchRestaurants = async () => {
      setIsLoading(true);
      setError(null);
      
      try {
        // This would be replaced with actual API call
        const response = await fetch(`/api/admin/restaurants?page=${page}&limit=${limit}`);
        
        if (!response.ok) {
          throw new Error('Failed to fetch restaurants');
        }
        
        const data: RestaurantListResponse = await response.json();
        setRestaurants(data.restaurants);
        setTotalCount(data.totalCount);
      } catch (err) {
        setError(err instanceof Error ? err : new Error('Unknown error occurred'));
      } finally {
        setIsLoading(false);
      }
    };

    fetchRestaurants();
  }, [page, limit]);

  return {
    restaurants,
    totalCount,
    isLoading,
    error,
    currentPage: page,
    pageSize: limit,
    totalPages: Math.ceil(totalCount / limit)
  };
};

export default useAdminRestaurantList;
