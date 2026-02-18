import React, { useState } from 'react';
import { cn } from '@/lib/utils';
import { CompactTabNavigation } from './CompactTabNavigation';

interface TokenContainerProps {
  className?: string;
  metrics: {
    own: number;
    yield: number;
    leverage: number;
    growth: number;
  };
}

export function TokenContainer({ 
  className, 
  metrics
}: TokenContainerProps) {
  // Tab navigation state
  const [activeTab, setActiveTab] = useState('token-details');
  
  return (
    <div className={cn("flex flex-col rounded-xl overflow-hidden border border-border bg-card/40", className)}>
      <CompactTabNavigation 
        tabs={[
          { id: 'token-details', label: 'Token', active: activeTab === 'token-details' },
          { id: 'token-utility', label: 'Utility', active: activeTab === 'token-utility' },
          { id: 'schedule', label: 'Schedule', active: activeTab === 'schedule' },
        ]}
        onChange={(id) => setActiveTab(id)}
        variant="outline"
      />
      
      {/* Token Details Tab Content */}
      {activeTab === 'token-details' && (
        <div className="bg-background p-3 rounded-b-xl">
          <div className="space-y-4">
            <div className="flex justify-between items-center">
              <div className="text-muted-foreground text-[12px]">Symbol</div>
              <div className="font-medium text-[12px]">RMINT</div>
            </div>
            
            <div className="flex justify-between items-center">
              <div className="text-muted-foreground text-[12px]">Blockchain</div>
              <div className="font-medium text-[12px]">Ethereum</div>
            </div>
            
            <div className="flex justify-between items-center">
              <div className="text-muted-foreground text-[12px]">Contract</div>
              <div className="font-medium text-[12px] flex items-center gap-1">
                0x123....abc
                <button className="text-muted-foreground hover:text-foreground">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path d="M18 13v6a2 2 0 01-2 2H5a2 2 0 01-2-2V8a2 2 0 012-2h6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                    <path d="M15 3h6v6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                    <path d="M10 14L21 3" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                  </svg>
                </button>
              </div>
            </div>
            
            <div className="flex justify-between items-center">
              <div className="text-muted-foreground text-[12px]">Total Supply</div>
              <div className="font-medium text-[12px]">1,000,000</div>
            </div>
            
            <div className="flex justify-between items-center">
              <div className="text-muted-foreground text-[12px]">Token Price</div>
              <div className="font-medium text-[12px]">$12.87</div>
            </div>
          </div>
        </div>
      )}
      
      {/* Token Utility Tab Content */}
      {activeTab === 'token-utility' && (
        <div className="bg-background p-2 rounded-b-xl">
          <div className="grid grid-cols-2 gap-2 bg-background text-center">
            {/* Own percentage */}
            <div className="bg-card text-card-foreground p-2 rounded-xl border border-border shadow-sm">
              <div className="text-[13px] font-bold text-primary">{metrics.own}%</div>
              <div className="text-[11px] font-medium text-muted-foreground">Own</div>
              <div className="text-[10px] text-muted-foreground/70">of value invested</div>
            </div>
            
            {/* Yield percentage */}
            <div className="bg-card text-card-foreground p-2 rounded-xl border border-border shadow-sm">
              <div className="text-[13px] font-bold text-primary">{metrics.yield}%</div>
              <div className="text-[11px] font-medium text-muted-foreground">Yield</div>
              <div className="text-[10px] text-muted-foreground/70">annual returns</div>
            </div>
            
            {/* Leverage percentage */}
            <div className="bg-card text-card-foreground p-2 rounded-xl border border-border shadow-sm">
              <div className="text-[13px] font-bold text-primary">{metrics.leverage}%</div>
              <div className="text-[11px] font-medium text-muted-foreground">Leverage</div>
              <div className="text-[10px] text-muted-foreground/70">of value invested</div>
            </div>
            
            {/* Growth percentage */}
            <div className="bg-card text-card-foreground p-2 rounded-xl border border-border shadow-sm">
              <div className="text-[13px] font-bold text-primary">{metrics.growth}%</div>
              <div className="text-[11px] font-medium text-muted-foreground">Growth</div>
              <div className="text-[10px] text-muted-foreground/70">capital appreciation</div>
            </div>
          </div>
        </div>
      )}
      
      {/* Schedule Tab Content */}
      {activeTab === 'schedule' && (
        <div className="bg-background rounded-b-xl p-6">
          <div className="space-y-10">
            <div className="flex justify-between items-center">
              <div className="text-foreground text-[12px]">Presale Start</div>
              <div className="font-medium text-[12px]">16 April, 2025</div>
            </div>
            
            <div className="flex justify-between items-center">
              <div className="text-foreground text-[12px]">Presale End</div>
              <div className="font-medium text-[12px]">12 July, 2025</div>
            </div>
            
            <div className="flex justify-between items-center">
              <div className="text-foreground text-[12px]">Public Sale</div>
              <div className="font-medium text-[12px]">07, Nov, 2025</div>
            </div>
            
            <div className="flex justify-between items-center">
              <div className="flex items-center">
                <div className="w-6 h-6 rounded-full border border-foreground mr-2 flex-shrink-0"></div>
                <div className="text-foreground text-[12px]">Token Launch</div>
              </div>
              <div className="font-medium text-[12px]">02 Jan, 2026</div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
