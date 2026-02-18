"use client";
import React from 'react';
import { 
  PortfolioHeaderContainer,
  OrnatePortfolioCard,
  TokenLifecycleTabs 
} from '@/features/portfolio-card/components';

export default function InvestorMyPortfolioPage() {
  return (
    <div className="container mx-auto py-6 max-w-7xl">
      <div className="space-y-8">
        <div className="w-full max-w-[650px] mx-auto flex flex-col gap-6">
          <PortfolioHeaderContainer
            walletAddress="0x123...abc"
            networkName="Polygon"
            portfolioValue="$12,450"
            totalInvestments={3}
          />
          <OrnatePortfolioCard
            restaurantName="Sunset Grill"
            currentValue="$2,500.75"
            tokenInfo="2,500 RMOT-SNG (8%)"
            acquiredDate="Jan 15, 2023"
            initialInvestment="$2,000.00"
            currentValueSmall="$2,500.00"
          />
          <TokenLifecycleTabs />
          {/* Portfolio components will be added here one by one */}
        </div>
      </div>
    </div>
  );
} 