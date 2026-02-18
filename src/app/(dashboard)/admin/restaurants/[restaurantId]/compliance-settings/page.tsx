// Skip static generation for this page
export const dynamic = "force-dynamic";

export default function RestaurantComplianceSettingsPage({ params }: { params: { restaurantId: string } }) {
  return (
    <div>
      <h1>Compliance & Settings</h1>
      <p>Restaurant ID: {params.restaurantId}</p>
      <div>Compliance management and settings for this restaurant</div>
    </div>
  );
}
