"use client";

import React, { useState } from 'react';
import Image from 'next/image';
import { cn } from '@/lib/utils';
import { CompactTabNavigation } from './CompactTabNavigation';
import { DocumentsList } from './DocumentsList';
import { H3, BodyText, LargeText, SmallText, TinyText } from '@/components/ui/typography';
import { WalletAddress } from '@/components/ui/wallet-address';

interface DigitalAssetContainerProps {
  className?: string;
  assetData: {
    name: string;
    description: string;
    image: string;
    stats: {
      raising: string;
      raised: string;
      investors: string;
      daysLeft: string;
    }
  };
  documents: {
    title: string;
    icon: 'whitepaper' | 'agreement' | 'legal';
  }[];
}

export function DigitalAssetContainer({ 
  className, 
  assetData,
  documents
}: DigitalAssetContainerProps) {
  // Set Digital Asset as default tab
  const [activeTab, setActiveTab] = useState('digital-asset');
  
  return (
    <div className={cn("flex flex-col rounded-lg overflow-hidden border border-border bg-card", className)}>
      <CompactTabNavigation 
        tabs={[
          { id: 'digital-asset', label: 'Digital Asset', active: activeTab === 'digital-asset' },
          { id: 'co-owners', label: 'Co-owners', active: activeTab === 'co-owners' },
          { id: 'asset-documents', label: 'Docs', active: activeTab === 'asset-documents' },
        ]}
        onChange={(id) => setActiveTab(id)}
        variant="outline"
      />
      
      {/* Digital Asset Tab Content */}
      {activeTab === 'digital-asset' && (
        <div className="bg-background p-4 rounded-b-lg">
          <div className="bg-muted/50 rounded-lg text-foreground">
            {/* Asset header with image and details */}
            <div className="flex items-center gap-4 p-4 pb-3">
              <div className="relative w-16 h-16 rounded-full overflow-hidden border border-border flex-shrink-0">
                <Image
                  src={assetData.image}
                  alt={assetData.name}
                  fill
                  className="object-cover"
                />
              </div>
              <div>
                <H3 className="mb-1">{assetData.name}</H3>
                <BodyText className="text-muted-foreground leading-relaxed">{assetData.description}</BodyText>
              </div>
            </div>

            {/* Stats grid: 2x2 grid with funding information */}
            <div className="grid grid-cols-2 gap-4 p-4 text-center">
              {/* Top row */}
              <div className="bg-card text-card-foreground p-4 rounded-lg border border-border">
                <LargeText className="font-semibold tracking-tight mb-1 text-primary">{assetData.stats.raising}</LargeText>
                <BodyText className="text-muted-foreground text-sm">Raising</BodyText>
              </div>
              <div className="bg-card text-card-foreground p-4 rounded-lg border border-border">
                <LargeText className="font-semibold tracking-tight mb-1 text-primary">{assetData.stats.raised}</LargeText>
                <BodyText className="text-muted-foreground text-sm">Raised</BodyText>
              </div>
              
              {/* Bottom row */}
              <div className="bg-card text-card-foreground p-4 rounded-lg border border-border">
                <LargeText className="font-semibold tracking-tight mb-1 text-primary">{assetData.stats.investors}</LargeText>
                <BodyText className="text-muted-foreground text-sm">Investors</BodyText>
              </div>
              <div className="bg-card text-card-foreground p-4 rounded-lg border border-border">
                <LargeText className="font-semibold tracking-tight mb-1 text-primary">{assetData.stats.daysLeft}</LargeText>
                <BodyText className="text-muted-foreground text-sm">Days left</BodyText>
              </div>
            </div>
          </div>
        </div>
      )}
      
      {/* Co-owners Tab Content */}
      {activeTab === 'co-owners' && (
        <div className="bg-background rounded-b-lg p-4">
          {/* Co-owners grid */}
          <div className="grid grid-cols-2 gap-4">
            {[
              { id: 1, address: "0x7a...3A9", role: "Chef", image: "/images/co-owner-placeholder.svg" },
              { id: 2, address: "243a...3fw", role: "Co-chef", image: "/images/co-owner-placeholder.svg" },
            ].map((owner) => (
              <div key={owner.id} className="flex flex-col items-center p-4 bg-card text-card-foreground rounded-lg border border-border">
                <div className="w-16 h-16 rounded-full overflow-hidden mb-3 border border-border relative">
                  <Image 
                    src={owner.image} 
                    alt={owner.role} 
                    fill 
                    className="object-cover" 
                  />
                </div>
                <div className="text-center mb-1">
                  <WalletAddress 
                    address={owner.address} 
                    variant="contained"
                    showCopy
                  />
                </div>
                <div className="text-center">
                  <BodyText className="text-muted-foreground text-sm">{owner.role}</BodyText>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
      
      {/* Asset Documents Tab Content */}
      {activeTab === 'asset-documents' && (
        <div className="bg-background rounded-b-lg p-4">
          <DocumentsList documents={documents} />
        </div>
      )}
    </div>
  );
}
