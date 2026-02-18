"use client";
import React from 'react';
import { cn } from '@/lib/utils';
import Image from 'next/image';
import OrnateCardBg from '@/assets/ornate-card-bg.svg';
import { H1, H3, BodyText, LargeText } from '@/components/ui/typography';

interface OrnatePortfolioCardProps {
  restaurantName: string;
  currentValue: string;
  tokenInfo: string;
  tokenInfoHighlight?: string;
  acquiredDate: string;
  initialInvestment: string;
  currentValueSmall: string;
  className?: string;
}

export function OrnatePortfolioCard({
  restaurantName,
  currentValue,
  tokenInfo,
  acquiredDate,
  initialInvestment,
  currentValueSmall,
  className,
}: OrnatePortfolioCardProps) {
  return (
    <div className={cn(
      "mx-auto w-full rounded-lg overflow-hidden border border-border bg-card shadow-sm",
      className
    )}>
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
        </div>
        
        {/* Content layer positioned over background */}
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="w-full h-full flex flex-col items-center justify-center px-6 py-4">
            {/* Title */}
            <BodyText className="text-muted-foreground mb-2 text-center font-medium">Your investment in {restaurantName}</BodyText>
            {/* Current Value Large */}
            <H1 className="text-foreground tracking-tight mb-2 text-center font-bold">{currentValue}</H1>
            {/* Token Info Highlighted */}
            <LargeText className="text-primary font-semibold mb-1 text-center">{tokenInfo}</LargeText>
            {/* Acquired Date */}
            <BodyText className="text-sm text-muted-foreground mb-6 text-center">Acquired: {acquiredDate}</BodyText>
            {/* Investment Details Row */}
            <div className="flex flex-row w-full justify-between mt-2">
              <div className="flex flex-col items-center flex-1">
                <BodyText className="text-muted-foreground text-sm mb-1">Initial Investment</BodyText>
                <LargeText className="text-foreground font-semibold">{initialInvestment}</LargeText>
              </div>
              <div className="flex flex-col items-center flex-1">
                <BodyText className="text-muted-foreground text-sm mb-1">Current Value</BodyText>
                <LargeText className="text-foreground font-semibold">{currentValueSmall}</LargeText>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
} 