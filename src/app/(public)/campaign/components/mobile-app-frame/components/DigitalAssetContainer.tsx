import React, { useState } from 'react';
import Image from 'next/image';
import { cn } from '@/lib/utils';
import { CompactTabNavigation } from './CompactTabNavigation';
import { DocumentsList } from './DocumentsList';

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
  // Tab navigation state
  const [activeTab, setActiveTab] = useState('digital-asset');
  
  return (
    <div className={cn("flex flex-col rounded-xl overflow-hidden border border-border bg-card/40", className)}>
      <CompactTabNavigation 
        tabs={[
          { id: 'digital-asset', label: 'Digital Asset', active: activeTab === 'digital-asset' },
          { id: 'co-owners', label: 'Co-owners', active: activeTab === 'co-owners' },
          { id: 'asset-documents', label: 'Docs', active: activeTab === 'asset-documents' },
        ]}
        onChange={(id) => setActiveTab(id)}
        variant="default"
      />
      
      {/* Digital Asset Tab Content */}
      {activeTab === 'digital-asset' && (
        <div className="bg-background p-2 rounded-b-xl">
          <div className="bg-muted/80 rounded-lg text-foreground rounded-t-none">
            {/* Asset header with image and details */}
            <div className="flex items-center gap-3 p-4 pb-3">
              <div className="relative w-16 h-16 rounded-full overflow-hidden border border-border flex-shrink-0">
                <Image
                  src={assetData.image}
                  alt={assetData.name}
                  fill
                  className="object-cover"
                />
              </div>
              <div>
                <h3 className="font-sans text-[16px] font-semibold text-foreground">{assetData.name}</h3>
                <p className="text-muted-foreground text-[12px]">{assetData.description}</p>
              </div>
            </div>

            {/* Stats grid: 2x2 grid with funding information */}
            <div className="grid grid-cols-2 gap-2 p-2 text-center">
              {/* Top row */}
              <div className="bg-card text-card-foreground p-2 rounded-xl border border-border shadow-sm">
                <div className="text-[13px] font-bold text-primary">{assetData.stats.raising}</div>
                <div className="text-[10px] font-medium text-muted-foreground">Raising</div>
              </div>
              <div className="bg-card text-card-foreground p-2 rounded-xl border border-border shadow-sm">
                <div className="text-[13px] font-bold text-primary">{assetData.stats.raised}</div>
                <div className="text-[10px] font-medium text-muted-foreground">Raised</div>
              </div>
              
              {/* Bottom row */}
              <div className="bg-card text-card-foreground p-2 rounded-xl border border-border shadow-sm">
                <div className="text-[13px] font-bold text-primary">{assetData.stats.investors}</div>
                <div className="text-[10px] font-medium text-muted-foreground">Investors</div>
              </div>
              <div className="bg-card text-card-foreground p-2 rounded-xl border border-border shadow-sm">
                <div className="text-[13px] font-bold text-primary">{assetData.stats.daysLeft}</div>
                <div className="text-[10px] font-medium text-muted-foreground">Days left</div>
              </div>
            </div>
          </div>
        </div>
      )}
      
      {/* Co-owners Tab Content */}
      {activeTab === 'co-owners' && (
        <div className="bg-background rounded-b-xl p-3">
          {/* Co-owners grid */}
          <div className="grid grid-cols-2 gap-3">
            {[
              { id: 1, address: "0x7a...3A9", role: "Chef", image: "/images/co-owner-placeholder.svg" },
              { id: 2, address: "243a...3fw", role: "Co-chef", image: "/images/co-owner-placeholder.svg" },
            ].map((owner) => (
              <div key={owner.id} className="flex flex-col items-center p-4 bg-card text-card-foreground rounded-xl border border-border shadow-sm">
                <div className="w-16 h-16 rounded-full overflow-hidden mb-3 border border-border relative">
                  <Image 
                    src={owner.image} 
                    alt={owner.role} 
                    fill 
                    className="object-cover" 
                  />
                </div>
                <div className="text-sm font-medium text-primary">{owner.address}</div>
                <div className="text-xs text-primary/70">{owner.role}</div>
              </div>
            ))}
          </div>
        </div>
      )}
      
      {/* Asset Documents Tab Content */}
      {activeTab === 'asset-documents' && (
        <div className="bg-background rounded-b-xl pt-3">
          <DocumentsList documents={documents} />
        </div>
      )}
    </div>
  );
}
