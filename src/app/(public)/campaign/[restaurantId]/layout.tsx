import React from 'react';
import type { ReactNode } from 'react';

interface CampaignLayoutProps {
  children: ReactNode;
}

const CampaignLayout = ({ children }: CampaignLayoutProps) => {
  return (
    <div className="w-full bg-background">
      {/* Main content with controlled max width */}
      <div className="max-w-[1200px] mx-auto px-4 w-full border-x border-border/20">
        {children}
      </div>
    </div>
  );
};

export default CampaignLayout;
