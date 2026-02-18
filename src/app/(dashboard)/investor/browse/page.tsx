import React from 'react';
import { OrnateInvestmentCard } from '@/features/investor-card/components/ornate-investment-card';
import { DigitalAssetContainer } from '@/features/investor-card/components/DigitalAssetContainer';
import { TokenContainer } from '@/features/investor-card/components/TokenContainer';
import { SignupContainer } from '@/features/investor-card/components/SignupContainer';
import { TokenHeaderContainer } from '@/features/investor-card/components/TokenHeaderContainer';
import { FinancialProjectionContainer } from '@/features/investor-card/components/FinancialProjectionContainer';
import { ProceedToInvestContainer } from '@/features/investor-card/components/ProceedToInvestContainer';

export default function InvestorBrowsePage() {
  return (
    <div className="container mx-auto py-6 max-w-7xl">
      <div className="space-y-8">
        <div className="w-full max-w-[650px] mx-auto flex flex-col gap-6">
          <TokenHeaderContainer
            contractAddress="0x123...abc"
            networkName="Polygon"
          />
          <OrnateInvestmentCard 
            amount="$325,000" 
            investorsText={"+4 investors bought last week"}
          />
          <DigitalAssetContainer
            assetData={{
              name: "RMINT #3 LLC",
              description: "Contemporary fusion restaurant",
              image: "/images/restaurant-interior.jpg",
              stats: {
                raising: "$500k",
                raised: "$325k",
                investors: "48",
                daysLeft: "27"
              }
            }}
            documents={[
              { title: 'Whitepaper', icon: 'whitepaper' },
              { title: 'Subscription Agreement', icon: 'agreement' },
              { title: 'Legal Documents', icon: 'legal' },
            ]}
          />
          <TokenContainer metrics={{ own: 100, yield: 12, leverage: 50, growth: 20 }} />
          <SignupContainer />
          <FinancialProjectionContainer />
          <ProceedToInvestContainer />
        </div>
      </div>
    </div>
  );
} 