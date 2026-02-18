// Skip static generation for this page
export const dynamic = "force-dynamic";

export default function RestaurantSettingsPage({ params }: { params: { restaurantId: string } }) {
  return (
    <div>
      <h1>Restaurant Settings</h1>
      <p>Restaurant ID: {params.restaurantId}</p>
      <div>General settings and configuration for this restaurant</div>
    </div>
  );
}
