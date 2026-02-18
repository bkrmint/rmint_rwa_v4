'use client';

import React from 'react';

import { HeroSection } from './sections/hero-section';
import { RestaurantProfile } from './sections/restaurant-profile';
import { InvestmentProposition } from './sections/investment-proposition';
import { BusinessFinancialSection } from './sections/business-financial-section';
import { FAQSection } from './sections/faq-section';
import { Card } from '@/components/ui/card';
import { H2, SectionSubtitle } from '@/components/ui/typography';

import { RestaurantCampaign } from '../types/campaign';
import { SocialShare } from './social-share/social-share';

interface CampaignViewProps {
  campaign: RestaurantCampaign;
}

export const CampaignView: React.FC<CampaignViewProps> = ({ campaign }) => {
  // Destructure necessary properties from the campaign object
  const {
    restaurantName,
    description,
    media,
    tokenSymbol,
    tokenomics,
    contractAddress,
    fundingGoal,
    currentFunding,
    location,
    faq,
  } = campaign;

  // Transform data for components
  const revenueModelItems = [
    { name: 'Dine-in service', percentage: 70 },
    { name: 'Takeout and delivery', percentage: 20 },
    { name: 'Catering services', percentage: 10 },
  ];

  return (
    <div className="flex flex-col min-h-screen">
      {/* Hero Section */}
      <HeroSection
        title={restaurantName}
        subtitle={description.short}
        tokenInfo={{
          symbol: tokenSymbol,
          blockchain: "Ethereum",
          contractAddress: contractAddress || undefined,
          totalSupply: tokenomics.totalSupply,
          tokenPrice: tokenomics.valuation.tokenPrice,
          fundingGoal: fundingGoal,
          currentFunding: currentFunding
        }}
        imageUrl={media.heroImage}
      />
      
      <div className="py-8">
        {/* Restaurant Profile */}
        <section id="overview" className="scroll-mt-16 py-12">
          <RestaurantProfile
            name={restaurantName}
            description={description.full}
            location={location}
            images={media.gallery}
          />
        </section>

        {/* Investment Proposition */}
        <section id="investment" className="scroll-mt-16 py-12">
          <InvestmentProposition
            valueProposition="Our revenue model is built on multiple streams to ensure sustainable growth and investor returns."
            revenueModel={{ items: revenueModelItems }}
            expectedReturns={{
              roi: 0,
              description: 'Quarterly dividend distributions starting 6 months after opening'
            }}
            exitStrategy="Expansion opportunities that may include additional funding rounds"
            restaurantName={restaurantName}
          />
        </section>

        {/* Business Plan & Financial Projections - Private Sections */}
        <section id="private-sections">
          <BusinessFinancialSection />
        </section>

        {/* Team Section removed - now integrated into Restaurant Profile */}

        {/* FAQ Section */}
        <section id="faq" className="scroll-mt-16 py-12">
          <FAQSection
            faqs={faq}
          />
        </section>
        
        {/* Share Campaign Section */}
        <section id="share" className="scroll-mt-16 py-12 bg-muted/10">
          <div className="max-w-3xl mx-auto text-center px-4">
            <H2 className="mb-4 text-primary">Share This Opportunity</H2>
            <SectionSubtitle className="mb-8 text-center">Help spread the word about {restaurantName} and its investment opportunity with your network.</SectionSubtitle>
            
            <Card className="p-6 inline-block">
              <div className="flex flex-col items-center gap-4">
                <SocialShare 
                  showLabels={true}
                  title={`Invest in ${restaurantName} - A Unique Restaurant Investment Opportunity`}
                  text={`Check out this investment opportunity for ${restaurantName}. ${description.short}`}
                  hashtags={['RestaurantInvesting', 'FoodBusiness', 'Investment']}
                  size="lg"
                />
              </div>
            </Card>
          </div>
        </section>
      </div>
    </div>
  );
};
