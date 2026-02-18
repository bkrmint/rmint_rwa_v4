"use client";

// Skip static generation for this page
export const dynamic = "force-dynamic";

import React from 'react';
import { useRouter } from 'next/navigation';
import ReviewSectionCard from '@/features/admin/restaurants/onboarding/pages/ReviewSectionCard';

export default function TokenizationReviewPage() {
  const router = useRouter();
  
  // This would normally come from a context or state management system
  const mockRestaurantDetails = {
    legalEntityName: 'La Pizzeria Divina LLC',
    displayName: 'La Pizzeria Divina',
    zipCode: '33131',
    seqNo: '05',
    onChainId: '33131-05-LPDLLC',
    totalRmotSupply: 500000,
    rmotSymbol: 'LPDRMT',
    regLockup: 12
  };

  const mockTreasurySafeDetails = {
    minSignatures: 2,
    treasurySafe: '0xRMINTRepWallet1',
    operatorSafe: '0xChefLuigiWallet',
    restaurantLegalEntity: '0xAIEngineTreasuryWallet'
  };

  const mockTokenSaleConfig = {
    initialPrice: 1.00,
    tokenForSale: 150000,
    startDate: new Date('2025-06-15'),
    endDate: new Date('2025-07-15'),
    minInvestment: 500,
    maxInvestment: 25000,
    fundsRecipient: '0xRestaurantOpsWallet...',
    whitelisting: 'Required (Global KYC List)'
  };

  const handleDeploy = () => {
    // This would handle the actual deployment logic
    console.log('Deploying restaurant tokenization...');
    // After successful deployment, redirect to confirmation or dashboard
    router.push('/admin/restaurants/onboard/step3');
  };

  return (
    <ReviewSectionCard 
      restaurantDetails={mockRestaurantDetails}
      treasurySafeDetails={mockTreasurySafeDetails}
      tokenSaleConfig={mockTokenSaleConfig}
      onDeploy={handleDeploy}
    />
  );
}
