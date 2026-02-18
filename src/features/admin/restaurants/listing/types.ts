export interface Restaurant {
  id: string;
  name: string;
  location: string;
  tokenizationStatus?: string;
  createdAt: string;
  updatedAt: string;
  primaryRmotAddress?: string;
  // Additional fields as needed
}

export interface RestaurantListResponse {
  restaurants: Restaurant[];
  totalCount: number;
  page: number;
  limit: number;
}
