'use client';

import React from 'react';
import { Card, CardContent } from "@/components/ui/card";
import { H3, SectionHeader, SmallText } from "@/components/ui/typography";

interface InvestmentPropositionProps {
  restaurantName: string;
  valueProposition: string;
  revenueModel: {
    items: Array<{
      name: string;
      percentage: number;
    }>;
  };
  expectedReturns: {
    roi: number;
    description: string;
  };
  exitStrategy: string;
}

export const InvestmentProposition: React.FC<InvestmentPropositionProps> = ({
  restaurantName,
  valueProposition,
  revenueModel,
  expectedReturns,
  exitStrategy
}) => {
  return (
    <section className="py-12">
      <SectionHeader
        title="Investment Proposition"
        subtitle={`Explore the financial opportunity in ${restaurantName}`}
      />
      
      {/* Fixed width container - 1200px */}
      <div className="max-w-[1200px] mx-auto">
        {/* 2x2 Grid layout */}
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '32px' }}>
          {/* Row 1 */}
          <div style={{ display: 'flex', width: '100%', gap: '32px' }}>
            {/* Value Proposition - Top Left - 50% width */}
            <div style={{ width: 'calc(50% - 16px)' }}>
              <Card className="h-[250px] overflow-auto">
                <CardContent className="p-6">
                  <div className="flex items-start mb-3">
                    <div className="bg-primary/10 p-2 rounded-lg mr-3">
                      <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-primary">
                        <path d="M12 2L2 7l10 5 10-5-10-5z"/>
                        <path d="M2 17l10 5 10-5"/>
                        <path d="M2 12l10 5 10-5"/>
                      </svg>
                    </div>
                    <H3>Value Proposition</H3>
                  </div>
                  <SmallText className="mb-3">Invest in {restaurantName} and gain:</SmallText>
                  <ul className="space-y-1">
                    <li className="flex items-center">
                      <span className="text-primary mr-2">•</span>
                      <SmallText className="inline">Ownership stake in a chef-driven concept</SmallText>
                    </li>
                    <li className="flex items-center">
                      <span className="text-primary mr-2">•</span>
                      <SmallText className="inline">Revenue sharing via quarterly distributions</SmallText>
                    </li>
                    <li className="flex items-center">
                      <span className="text-primary mr-2">•</span>
                      <SmallText className="inline">Exclusive perks for token holders</SmallText>
                    </li>
                  </ul>
                </CardContent>
              </Card>
            </div>
            
            {/* Revenue Model - Top Right - 50% width */}
            <div style={{ width: 'calc(50% - 16px)' }}>
              <Card className="h-[250px] overflow-auto">
                <CardContent className="p-6">
                  <div className="flex items-start mb-3">
                    <div className="bg-primary/10 p-2 rounded-lg mr-3">
                      <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-primary">
                        <circle cx="12" cy="12" r="10"/>
                        <path d="M12 7v10"/>
                        <path d="M15 10h-6"/>
                        <path d="M15 14h-6"/>
                      </svg>
                    </div>
                    <H3>Revenue Model</H3>
                  </div>
                  <SmallText className="mb-3">{valueProposition}</SmallText>
                  <div className="space-y-2">
                    {revenueModel.items.map((item, index) => (
                      <div key={index} className="flex justify-between items-center">
                        <SmallText className="inline">{item.name}</SmallText>
                        <SmallText className="inline font-bold text-primary">{item.percentage}%</SmallText>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>

          {/* Row 2 */}
          <div style={{ display: 'flex', width: '100%', gap: '32px' }}>
            {/* Expected Returns - Bottom Left - 50% width */}
            <div style={{ width: 'calc(50% - 16px)' }}>
              <Card className="h-[250px] overflow-auto">
                <CardContent className="p-6">
                  <div className="flex items-start mb-3">
                    <div className="bg-primary/10 p-2 rounded-lg mr-3">
                      <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-primary">
                        <polyline points="22 7 13.5 15.5 8.5 10.5 2 17"/>
                        <polyline points="16 7 22 7 22 13"/>
                      </svg>
                    </div>
                    <H3>Expected Returns</H3>
                  </div>
                  <div className="mb-3 flex items-center justify-center">
                    <div className="bg-primary/5 rounded-full w-24 h-24 flex items-center justify-center">
                      <div className="text-center">
                        <div className="text-[clamp(1.375rem,2.5vw,1.625rem)] font-bold text-primary">{expectedReturns.roi}%</div>
                        <SmallText>Projected ROI</SmallText>
                      </div>
                    </div>
                  </div>
                  <SmallText className="text-center">{expectedReturns.description}</SmallText>
                </CardContent>
              </Card>
            </div>
            
            {/* Exit Strategy - Bottom Right - 50% width */}
            <div style={{ width: 'calc(50% - 16px)' }}>
              <Card className="h-[250px] overflow-auto">
                <CardContent className="p-6">
                  <div className="flex items-start mb-3">
                    <div className="bg-primary/10 p-2 rounded-lg mr-3">
                      <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-primary">
                        <path d="M18 8L22 12L18 16"/>
                        <path d="M2 12H22"/>
                      </svg>
                    </div>
                    <H3>Exit Strategy</H3>
                  </div>
                  <SmallText className="mb-3">Clear paths to liquidity:</SmallText>
                  <ul className="space-y-1">
                    <li className="flex items-center">
                      <span className="text-primary mr-2">•</span>
                      <SmallText className="inline">Secondary market trading after 12-month lockup</SmallText>
                    </li>
                    <li className="flex items-center">
                      <span className="text-primary mr-2">•</span>
                      <SmallText className="inline">Potential buyback program in year 3</SmallText>
                    </li>
                    <li className="flex items-center">
                      <span className="text-primary mr-2">•</span>
                      <SmallText className="inline">{exitStrategy}</SmallText>
                    </li>
                  </ul>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
