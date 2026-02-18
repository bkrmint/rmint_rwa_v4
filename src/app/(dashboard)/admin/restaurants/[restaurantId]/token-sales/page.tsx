// Skip static generation for this page
export const dynamic = "force-dynamic";

export default function RestaurantTokenSalesPage({ params }: { params: { restaurantId: string } }) {
  return (
    <div>
      <h1>Token Sales</h1>
      <p>Restaurant ID: {params.restaurantId}</p>
      <div>Lists sales for THIS restaurant, with option to create new</div>
    </div>
  );
}
