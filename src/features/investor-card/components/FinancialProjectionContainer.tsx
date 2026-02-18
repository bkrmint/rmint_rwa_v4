"use client";
import React, { useState } from 'react';
import { CompactTabNavigation } from './CompactTabNavigation';
import { H3, BodyText, LargeText, SmallText } from '@/components/ui/typography';
import { Button } from '@/components/ui/button';
import Image from 'next/image';

export function FinancialProjectionContainer() {
  const [activeTab, setActiveTab] = useState('financial-projection');
  return (
    <div className="flex flex-col rounded-lg overflow-hidden border border-border bg-card">
      <CompactTabNavigation
        tabs={[
          { id: 'financial-projection', label: 'Financial Projection', active: activeTab === 'financial-projection' },
        ]}
        onChange={setActiveTab}
        variant="outline"
      />
      {activeTab === 'financial-projection' && (
        <div className="bg-background p-4 rounded-b-lg">
          <div className="bg-muted/50 rounded-lg text-foreground flex flex-col gap-4">
            {/* AI Health Score */}
            <div className="flex items-center gap-3 p-4 pb-0">
              <Image src="/images/restaurant-interior.jpg" alt="AI Health" width={40} height={40} className="rounded-full" />
              <div>
                <BodyText className="font-medium">AI Health Score</BodyText>
                <SmallText className="text-muted-foreground">82/100</SmallText>
              </div>
            </div>
            {/* Stats */}
            <div className="flex gap-4 px-4">
              <div className="flex-1 bg-card text-card-foreground p-4 rounded-lg border border-border flex flex-col items-center">
                <LargeText className="font-semibold tracking-tight mb-1 text-primary">11.2%/yr</LargeText>
                <SmallText className="text-muted-foreground">Projected ROI</SmallText>
              </div>
              <div className="flex-1 bg-card text-card-foreground p-4 rounded-lg border border-border flex flex-col items-center">
                <LargeText className="font-semibold tracking-tight mb-1 text-primary">Q2 2027</LargeText>
                <SmallText className="text-muted-foreground">Break Even Point</SmallText>
              </div>
            </div>
            {/* KPIs */}
            <div className="px-4 pb-2">
              <BodyText className="mb-2">Key KPIS</BodyText>
              <div className="flex gap-2">
                <span className="bg-muted/60 rounded-full px-3 py-1 text-xs font-medium">Revenue Growth</span>
                <span className="bg-muted/60 rounded-full px-3 py-1 text-xs font-medium">Profit Margin</span>
              </div>
            </div>
            {/* Button */}
            <div className="px-4 pb-4 flex justify-center">
              <Button variant="secondary" size="lg" className="h-12 w-[180px] text-lg font-semibold">
                Analyze
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
} 