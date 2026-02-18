// Skip static generation for this page
export const dynamic = "force-dynamic";

export default function TokenSaleManagePage({ 
  params 
}: { 
  params: { 
    restaurantId: string;
    tokenSaleContractAddress: string;
  } 
}) {
  return (
    <div>
      <h1>Token Sale Management</h1>
      <p>Restaurant ID: {params.restaurantId}</p>
      <p>Token Sale Contract Address: {params.tokenSaleContractAddress}</p>
      <div>Manages a specific sale for this restaurant</div>
    </div>
  );
}
