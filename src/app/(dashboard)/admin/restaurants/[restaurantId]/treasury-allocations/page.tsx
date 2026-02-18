// Skip static generation for this page
export const dynamic = "force-dynamic";

export default function RestaurantTreasuryAllocationsPage({ params }: { params: { restaurantId: string } }) {
  return (
    <div>
      <h1>Treasury Allocations</h1>
      <p>Restaurant ID: {params.restaurantId}</p>
      <div>Launched from Phase 1 Hub, specific to this restaurant's Treasury</div>
    </div>
  );
}
