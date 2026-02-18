'use client';

import React from 'react';
import { SocialShare } from './social-share';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';

export const SocialShareDemo = () => {
  return (
    <div className="container mx-auto p-6">
      <h1 className="text-3xl font-bold mb-8 font-serif">Social Share Component Demo</h1>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <Card>
          <CardHeader>
            <CardTitle>Default Dropdown Style</CardTitle>
            <CardDescription>Social sharing with a dropdown menu</CardDescription>
          </CardHeader>
          <CardContent className="flex justify-center">
            <SocialShare 
              title="Restaurant Investment Opportunity"
              text="Check out this amazing restaurant investment opportunity!"
              hashtags={['RestaurantInvesting', 'FoodBusiness', 'Investment']}
            />
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader>
            <CardTitle>Button Row with Labels</CardTitle>
            <CardDescription>Social sharing with individual labeled buttons</CardDescription>
          </CardHeader>
          <CardContent>
            <SocialShare 
              title="Restaurant Investment Opportunity"
              text="Check out this amazing restaurant investment opportunity!"
              hashtags={['RestaurantInvesting', 'FoodBusiness', 'Investment']}
              showLabels={true}
              size="sm"
            />
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader>
            <CardTitle>Large Size</CardTitle>
            <CardDescription>Social sharing with large buttons</CardDescription>
          </CardHeader>
          <CardContent className="flex justify-center">
            <SocialShare 
              title="Restaurant Investment Opportunity"
              text="Check out this amazing restaurant investment opportunity!"
              hashtags={['RestaurantInvesting', 'FoodBusiness', 'Investment']}
              size="lg"
            />
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader>
            <CardTitle>Custom Title & Text</CardTitle>
            <CardDescription>Social sharing with customized content</CardDescription>
          </CardHeader>
          <CardContent className="flex justify-center">
            <SocialShare 
              title="Invest in The Sunset Grill - 18% Projected ROI"
              text="I just discovered this incredible restaurant investment opportunity with an 18% projected ROI. Check it out!"
              hashtags={['Investing', 'RestaurantBusiness', 'PassiveIncome']}
            />
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default SocialShareDemo;
