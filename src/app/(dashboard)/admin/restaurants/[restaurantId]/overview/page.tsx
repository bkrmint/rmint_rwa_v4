// Skip static generation for this page
export const dynamic = "force-dynamic";

export default function RestaurantOverviewPage({ params }: { params: { restaurantId: string } }) {
  return (
    <div>
      <h1>Restaurant Overview Page</h1>
      <p>Restaurant ID: {params.restaurantId}</p>
      <div>This page contains the SmartContractLifecycleCard for its primary RMOT</div>
    </div>
  );
}
