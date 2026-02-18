// Skip static generation for this page
export const dynamic = "force-dynamic";

export default function RestaurantAIPerformanceViewPage({ params }: { params: { restaurantId: string } }) {
  return (
    <div>
      <h1>AI Performance View</h1>
      <p>Restaurant ID: {params.restaurantId}</p>
      <div>AI-driven performance analytics and insights for this restaurant</div>
    </div>
  );
}
