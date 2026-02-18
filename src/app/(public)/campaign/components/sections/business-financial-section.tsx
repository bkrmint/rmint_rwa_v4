'use client';

import React from 'react';
import { Button } from '@/components/ui/button';
import { H2, H3, SmallText, SectionSubtitle } from '@/components/ui/typography';

// No props required for this component
type BusinessFinancialSectionProps = Record<string, never>;

export const BusinessFinancialSection: React.FC<BusinessFinancialSectionProps> = () => {
  return (
    <section className="py-12 bg-muted/10 border-y border-border">
      <H2 className="mb-8 text-center text-primary">Business Plan & Financial Projections</H2>
      <SectionSubtitle className="mb-8 text-center max-w-3xl mx-auto">
        Access detailed business plans, financial projections, and proprietary information about this investment opportunity.
      </SectionSubtitle>
      
      {/* Fixed width container - 1200px */}
      <div className="max-w-[1200px] mx-auto">
        {/* Inner container with two columns at exactly 50/50 split */}
        <div className="flex gap-8 mb-12" style={{ display: 'flex' }}>
          {/* Left Column - Business Plan - exactly 50% width */}
          <div style={{ width: '50%' }}>
            <div className="bg-background p-6 rounded-xl border border-border shadow-sm h-full">
              <div className="bg-primary/10 p-3 rounded-lg inline-block mb-4">
                <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-primary">
                  <path d="M2 9a3 3 0 0 1 0-6h20a3 3 0 0 1 0 6H2Z"/>
                  <path d="M13 6h9"/>
                  <path d="M2 15a3 3 0 0 0 0 6h20a3 3 0 0 0 0-6H2Z"/>
                  <path d="M13 18h9"/>
                </svg>
              </div>
              <H3 className="mb-2">Business Plan</H3>
              <ul className="space-y-2 mb-4">
                <li className="flex items-center">
                  <span className="text-primary mr-2">•</span>
                  <SmallText className="inline text-muted-foreground">Detailed business model</SmallText>
                </li>
                <li className="flex items-center">
                  <span className="text-primary mr-2">•</span>
                  <SmallText className="inline text-muted-foreground">Target market analysis</SmallText>
                </li>
                <li className="flex items-center">
                  <span className="text-primary mr-2">•</span>
                  <SmallText className="inline text-muted-foreground">Competitive advantage</SmallText>
                </li>
                <li className="flex items-center">
                  <span className="text-primary mr-2">•</span>
                  <SmallText className="inline text-muted-foreground">Growth strategy</SmallText>
                </li>
              </ul>
            </div>
          </div>
          
          {/* Right Column - Financial Projections - exactly 50% width */}
          <div style={{ width: '50%' }}>
            <div className="bg-background p-6 rounded-xl border border-border shadow-sm h-full">
              <div className="bg-primary/10 p-3 rounded-lg inline-block mb-4">
                <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-primary">
                  <path d="M22 12h-4l-3 9L9 3l-3 9H2"/>
                </svg>
              </div>
              <H3 className="mb-2">Financial Projections</H3>
              <ul className="space-y-2 mb-4">
                <li className="flex items-center">
                  <span className="text-primary mr-2">•</span>
                  <SmallText className="inline text-muted-foreground">Projected ROI</SmallText>
                </li>
                <li className="flex items-center">
                  <span className="text-primary mr-2">•</span>
                  <SmallText className="inline text-muted-foreground">Revenue forecasts</SmallText>
                </li>
                <li className="flex items-center">
                  <span className="text-primary mr-2">•</span>
                  <SmallText className="inline text-muted-foreground">Profit margins</SmallText>
                </li>
                <li className="flex items-center">
                  <span className="text-primary mr-2">•</span>
                  <SmallText className="inline text-muted-foreground">Breakeven analysis</SmallText>
                </li>
              </ul>
            </div>
          </div>
        </div>
        
        {/* Centered Sign-In Button */}
        <div className="flex justify-center">
          <a href="/app/sign-in" className="inline-block">
            <Button size="lg">
              Sign In to View Private Information
            </Button>
          </a>
        </div>
      </div>
    </section>
  );
};
