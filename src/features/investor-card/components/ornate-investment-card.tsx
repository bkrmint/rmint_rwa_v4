"use client";
import React from 'react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import Image from 'next/image';
import OrnateCardBg from '@/assets/ornate-card-bg.svg';
import { H1, H3, LargeText } from '@/components/ui/typography';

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
      "mx-auto w-full rounded-lg overflow-hidden border border-border bg-card",
      className
    )}>
      {/* Container for ornate card with SVG background */}
      <div className="relative w-full aspect-[353/217] rounded-lg overflow-hidden">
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
            style={{ backgroundColor: 'hsl(var(--card))' }}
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
          <div className="w-full h-full flex flex-col items-center justify-center px-6 py-4">
            {/* Title - subtle color with improved spacing */}
            <H3 className="text-muted-foreground mb-2">Total Investment Received</H3>
            
            {/* Amount - increased size and extra bold with tracking */}
            <H1 className="text-foreground tracking-tight mb-3">{amount}</H1>
            
            {/* Investors - secondary text with muted color and improved spacing */}
            <H3 className="text-muted-foreground mb-8">{investorsText}</H3>
            
            {/* Buttons - centered with standardized widths and improved spacing */}
            <div className="flex flex-row items-center justify-center gap-4">
              <Button 
                variant="default" 
                size="lg"
                className="h-12 w-[180px] text-lg font-semibold tracking-wide"
                onClick={onEquityClick}
              >
                Equity
              </Button>
              <Button 
                variant="secondary" 
                size="lg"
                className="h-12 w-[180px] text-lg font-semibold tracking-wide"
                onClick={onDebtClick}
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
