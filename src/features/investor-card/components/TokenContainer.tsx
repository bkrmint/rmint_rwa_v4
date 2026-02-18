"use client";

import React, { useState } from 'react';
import { cn } from '@/lib/utils';
import { CompactTabNavigation } from './CompactTabNavigation';
import { H3, BodyText, LargeText, SmallText } from '@/components/ui/typography';

interface TokenContainerProps {
  className?: string;
  metrics?: {
    own: number;
    yield: number;
    leverage: number;
    growth: number;
  };
}

export function TokenContainer({ 
  className,
  metrics = {
    own: 100,
    yield: 12,
    leverage: 50,
    growth: 20,
  }
}: TokenContainerProps) {
  // Set Utility as default tab
  const [activeTab, setActiveTab] = useState('utility');
  
  return (
    <div className={cn("flex flex-col rounded-lg overflow-hidden border border-border bg-card", className)}>
      <CompactTabNavigation 
        tabs={[
          { id: 'utility', label: 'Utility', active: activeTab === 'utility' },
          { id: 'tokenomics', label: 'Tokenomics', active: activeTab === 'tokenomics' },
          { id: 'token-documents', label: 'Docs', active: activeTab === 'token-documents' },
        ]}
        onChange={(id) => setActiveTab(id)}
        variant="outline"
      />
      
      {/* Utility Tab Content */}
      {activeTab === 'utility' && (
        <div className="bg-background p-4 rounded-b-lg">
          <div className="bg-muted/50 rounded-lg text-foreground">
            {/* Stats grid: 2x2 grid with metrics */}
            <div className="grid grid-cols-2 gap-4 p-4 text-center">
              {/* Top row */}
              <div className="bg-card text-card-foreground p-4 rounded-lg border border-border">
                <LargeText className="font-semibold tracking-tight mb-1 text-primary">{metrics.own}%</LargeText>
                <BodyText className="text-muted-foreground text-sm">Own</BodyText>
              </div>
              <div className="bg-card text-card-foreground p-4 rounded-lg border border-border">
                <LargeText className="font-semibold tracking-tight mb-1 text-primary">{metrics.yield}%</LargeText>
                <BodyText className="text-muted-foreground text-sm">Yield</BodyText>
              </div>
              
              {/* Bottom row */}
              <div className="bg-card text-card-foreground p-4 rounded-lg border border-border">
                <LargeText className="font-semibold tracking-tight mb-1 text-primary">{metrics.leverage}%</LargeText>
                <BodyText className="text-muted-foreground text-sm">Leverage</BodyText>
              </div>
              <div className="bg-card text-card-foreground p-4 rounded-lg border border-border">
                <LargeText className="font-semibold tracking-tight mb-1 text-primary">{metrics.growth}%</LargeText>
                <BodyText className="text-muted-foreground text-sm">Growth</BodyText>
              </div>
            </div>
          </div>
        </div>
      )}
      
      {/* Tokenomics Tab Content */}
      {activeTab === 'tokenomics' && (
        <div className="bg-background rounded-b-lg p-4">
          <div className="bg-muted/50 rounded-lg p-4">
            <H3 className="mb-4 text-center">Token Distribution</H3>
            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <BodyText>Total Supply</BodyText>
                <LargeText className="font-semibold">1,000,000</LargeText>
              </div>
              <div className="flex justify-between items-center">
                <BodyText>Circulating Supply</BodyText>
                <LargeText className="font-semibold">750,000</LargeText>
              </div>
              <div className="flex justify-between items-center">
                <BodyText>Market Cap</BodyText>
                <LargeText className="font-semibold">$500,000</LargeText>
              </div>
            </div>
          </div>
        </div>
      )}
      
      {/* Token Documents Tab Content */}
      {activeTab === 'token-documents' && (
        <div className="bg-background rounded-b-lg p-4">
          <div className="bg-muted/50 rounded-lg p-4">
            <H3 className="mb-4 text-center">Token Documents</H3>
            <div className="space-y-2">
              <div className="flex items-center justify-between p-2 bg-card rounded-lg">
                <BodyText>Token Contract</BodyText>
                <SmallText className="text-muted-foreground">0x1234...5678</SmallText>
              </div>
              <div className="flex items-center justify-between p-2 bg-card rounded-lg">
                <BodyText>Audit Report</BodyText>
                <SmallText className="text-muted-foreground">PDF</SmallText>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
