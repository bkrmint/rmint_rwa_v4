import React from 'react';
import { MobileAppFrame } from './MobileAppFrame';
import { Header } from './Header';
import { OrnateInvestmentCard } from './ornate-investment-card';
import { DigitalAssetContainer } from './DigitalAssetContainer';
import { TokenContainer } from './TokenContainer';
import { SignupContainer } from './SignupContainer';

interface InvestmentDashboardProps {
  className?: string;
  investmentAmount?: string;
  investorsCount?: number;
  documents?: {
    title: string;
    icon: 'whitepaper' | 'agreement' | 'legal';
  }[];
  metrics?: {
    own: number;
    yield: number;
    leverage: number;
    growth: number;
  };
}

export function InvestmentDashboard({
  className,
  investmentAmount = '$325,000',
  investorsCount = 4,
  documents = [
    { title: 'Whitepaper', icon: 'whitepaper' },
    { title: 'Subscription Agreement', icon: 'agreement' },
    { title: 'Legal Documents', icon: 'legal' },
  ],
  metrics = {
    own: 100,
    yield: 12,
    leverage: 50,
    growth: 20,
  },
}: InvestmentDashboardProps) {
  
  return (
    <div className="flex flex-row items-start justify-start gap-8 w-full overflow-visible">
      {/* Mobile App Frame */}
      <div className="flex-shrink-0">
        <MobileAppFrame className={className}>
          <div className="flex flex-col space-y-3 px-2 py-2">
            <Header walletAddress="0x123.....abc" network="Polygon" />
            
            <OrnateInvestmentCard 
              amount={investmentAmount} 
              investorsText={`+${investorsCount} investors bought last week`}
            />
            
            {/* Digital Asset Container with 3 tabs */}
            <div className="pt-2">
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
                documents={documents}
              />
            </div>
            
            {/* Token Container with 3 tabs */}
            <div className="pt-2">
              <TokenContainer
                metrics={metrics}
              />
            </div>

            {/* Signup Container below TokenContainer */}
            <div className="pt-2">
              <SignupContainer />
            </div>
          </div>
        </MobileAppFrame>
      </div>
    </div>
  );
}
