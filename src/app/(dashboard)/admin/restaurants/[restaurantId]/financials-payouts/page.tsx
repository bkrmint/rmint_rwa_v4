// Skip static generation for this page
export const dynamic = "force-dynamic";

export default function RestaurantFinancialsPayoutsPage({ params }: { params: { restaurantId: string } }) {
  return (
    <div>
      <h1>Financials & Payouts</h1>
      <p>Restaurant ID: {params.restaurantId}</p>
      <div>Financial management and payout dashboard for this restaurant</div>
    </div>
  );
}
