import React from 'react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import Image from 'next/image';
import OrnateCardBg from '@/assets/ornate-card-bg.svg';

interface OrnateInvestmentCardProps {
  amount: string;
  investorsText: string;
  className?: string;
  onEquityClick?: () => void;
  onDebtClick?: () => void;
}

export function OrnateInvestmentCard({ 
  amount, 
  investorsText, 
  className,
  onEquityClick,
  onDebtClick
}: OrnateInvestmentCardProps) {
  return (
    <div className={cn(
      "mx-auto", // Center in mobile frame
      "w-full max-w-[353px] rounded-lg overflow-hidden ", // Added border for debugging
      className
    )}>
      {/* Container for ornate card with SVG background */}
      <div className="relative w-full aspect-[353/217] rounded-lg overflow-hidden ">
        {/* SVG background image - base layer */}
        <div className="absolute inset-0 w-full h-full">
          <Image 
            src={OrnateCardBg} 
            alt="Ornate card background" 
            fill 
            className="object-cover"
            priority
          />
        </div>
        
        {/* Enhanced paper-like texture with multiple layers */}
        <div className="absolute inset-0 w-full h-full">
          {/* Base paper color with slight warm tone */}
          <div 
            className="absolute inset-0 w-full h-full opacity-5"
            style={{ backgroundColor: '#f8f4e8' }}
          />
          
          {/* Primary fine grain texture */}
          <div 
            className="absolute inset-0 w-full h-full mix-blend-overlay opacity-30"
            style={{
              backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='paperNoiseFine'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.8' numOctaves='5' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23paperNoiseFine)' opacity='0.4'/%3E%3C/svg%3E")`,
              backgroundRepeat: 'repeat'
            }}
          />
          
          {/* Secondary coarse grain layer for texture depth */}
          <div 
            className="absolute inset-0 w-full h-full mix-blend-multiply opacity-10"
            style={{
              backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='paperNoiseCoarse'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.3' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23paperNoiseCoarse)' opacity='0.3'/%3E%3C/svg%3E")`,
              backgroundRepeat: 'repeat'
            }}
          />
          
          {/* Subtle paper fiber direction simulation */}
          <div 
            className="absolute inset-0 w-full h-full mix-blend-overlay opacity-15"
            style={{
              backgroundImage: 'linear-gradient(90deg, transparent 50%, rgba(0,0,0,0.02) 50%)',
              backgroundSize: '4px 4px'
            }}
          />
        </div>
        
        {/* Content layer positioned over background */}
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="w-[85%] h-[85%] flex flex-col items-center justify-center">
            {/* Title - subtle color */}
            <div className="text-[12px] text-muted-foreground/80 font-normal font-sans mb-0.5">
              Total Investment Received
            </div>
            
            {/* Amount - increased size and extra bold */}
            <div className="text-2xl font-extrabold text-foreground font-sans tracking-tight mb-0.5">
              {amount}
            </div>
            
            {/* Investors - secondary text with muted color */}
            <div className="text-[12px] text-muted-foreground font-medium font-sans mb-4">
              {investorsText}
            </div>
            
            {/* Buttons - more compact */}
            <div className="flex gap-1.5 w-[90%]">
              <Button 
                onClick={onEquityClick}
                className="flex-1 text-[12px] font-medium px-2 py-1 h-7 font-sans"
                variant="default" // Primary button - uses theme colors
                size="sm"
              >
                Equity
              </Button>
              
              <Button 
                onClick={onDebtClick}
                className="flex-1 text-[12px] font-medium px-2 py-1 h-7 font-sans border border-border/40"
                variant="secondary" // Using secondary with subtle border
                size="sm"
              >
                Debt
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
