'use client';

import React from 'react';
import SAFEContract from '@/features/restaurant-hub/components/SAFEContract';
import { Coins, Landmark, CircleDollarSign } from 'lucide-react';

// Dummy Data for SAFEContractProps (replace with actual data fetching/props)
const dummySafePageData = {
  restaurantName: 'Sunset Grill Central',
  safeAddress: '0x7890123456789012345678901234567890123def',
  safeName: 'Sunset Grill Treasury (SGC)',
  safeSolFile: 'Restaurant_Treasury_Safe_SGC.sol',
  associatedRmotSymbol: 'RMOT-SGC',
  associatedRmotAddress: '0xabc1234567890123456789012345678901234567',
  owners: [
    '0xOwnerOne000000000000000000000000000000000',
    '0xOwnerTwo000000000000000000000000000000000',
    '0xOwnerThree0000000000000000000000000000000',
  ],
  signatureThreshold: '2 of 3',
  safeNonce: 52,
  safeVersion: '1.3.0',
  tokenBalances: [
    { symbol: 'RMOT-SGC', balance: '2,500,000', type: 'RMOT', icon: <Coins className="h-4 w-4 text-muted-foreground" /> },
    { symbol: 'ETH', balance: '5.12', type: 'Native L2 token', icon: <Landmark className="h-4 w-4 text-muted-foreground" /> },
    { symbol: 'USDC', balance: '25,750', type: 'Stablecoin balance', icon: <CircleDollarSign className="h-4 w-4 text-muted-foreground" /> },
  ],
  allocationPlan: {
    details: 'Investor 35%, Chef 25%, AI 25%, Performance 15%',
    availableAmount: '1,500,000',
    currency: 'RMOT-SGC',
  },
};

const RestaurantSafeContractPage = ({ params }: { params: { restaurantId: string } }) => {
  // You can use params.restaurantId to fetch specific data if needed
  // For now, we're using the static dummySafePageData

  // You might want to adjust dummySafePageData based on restaurantId or fetch it
  const pageSpecificData = {
    ...dummySafePageData,
    restaurantName: `Restaurant ${params.restaurantId} Safe`, // Example of using restaurantId
  };

  return (
    <>
      <SAFEContract {...pageSpecificData} />
    </>
  );
};

export default RestaurantSafeContractPage;
