import * as React from 'react';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import Image from 'next/image';
import { H3, BodyText, LargeText } from '@/components/ui/typography';
import ClaimsContainer from './ClaimsContainer';
import LeverageContainer from './LeverageContainer';

export function TokenLifecycleTabs() {
  const [mainTab, setMainTab] = React.useState('lifecycle');
  const [subTab, setSubTab] = React.useState('stake');

  return (
    <div className="w-full">
      {/* Main Tabs */}
      <Tabs value={mainTab} onValueChange={setMainTab} className="w-full mb-6">
        <TabsList className="w-full grid grid-cols-2 bg-card rounded-lg overflow-hidden border-2 border-primary shadow-lg mb-8">
          <TabsTrigger 
            value="lifecycle" 
            className={cn(
              "text-lg font-semibold flex items-center justify-center h-[52px] py-0 px-2 transition-colors",
              mainTab === 'lifecycle' 
                ? 'border-b-4 border-primary text-primary bg-background -mb-1 z-10' 
                : 'border-b-4 border-transparent text-foreground bg-card'
            )}
            style={{ position: 'relative' }}
          >
            Token Lifecycle
          </TabsTrigger>
          <TabsTrigger 
            value="health" 
            className={cn(
              "text-lg font-semibold flex items-center justify-center h-[52px] py-0 px-2 transition-colors",
              mainTab === 'health' 
                ? 'border-b-4 border-primary text-primary bg-background -mb-1 z-10' 
                : 'border-b-4 border-transparent text-foreground bg-card'
            )}
            style={{ position: 'relative' }}
          >
            Current Financial Health
          </TabsTrigger>
        </TabsList>
        <TabsContent value="lifecycle">
          {/* Sub-tabs for Token Lifecycle */}
          <div className="mt-8">
            <Tabs value={subTab} onValueChange={setSubTab} className="w-full">
              <TabsList className="w-full grid grid-cols-2 bg-muted rounded-2xl overflow-hidden border border-border">
                <TabsTrigger 
                  value="stake" 
                  className={cn(
                    "text-base font-medium flex items-center justify-center h-[44px] py-0 px-2 transition-colors",
                    subTab === 'stake' && 'border-b-2 border-primary text-primary bg-background -mb-1 z-10',
                    subTab !== 'stake' && 'border-b-2 border-transparent text-foreground bg-muted'
                  )}
                  style={{ position: 'relative' }}
                >
                  My Stake & Claims
                </TabsTrigger>
                <TabsTrigger 
                  value="terms" 
                  className={cn(
                    "text-base font-medium flex items-center justify-center h-[44px] py-0 px-2 transition-colors",
                    subTab === 'terms' && 'border-b-2 border-primary text-primary bg-background -mb-1 z-10',
                    subTab !== 'terms' && 'border-b-2 border-transparent text-foreground bg-muted'
                  )}
                  style={{ position: 'relative' }}
                >
                  Terms
                </TabsTrigger>
              </TabsList>
              <TabsContent value="stake">
                <ClaimsContainer />
                <LeverageContainer />
              </TabsContent>
              <TabsContent value="terms">
                <div className="bg-card rounded-lg p-6 mt-4 border border-border shadow-sm min-h-[200px]">
                  Terms content goes here.
                </div>
              </TabsContent>
            </Tabs>
          </div>
        </TabsContent>
        <TabsContent value="health">
          <div className="bg-card rounded-lg p-6 mt-4 border border-border shadow-sm min-h-[200px]">
            Current Financial Health content goes here.
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
} 