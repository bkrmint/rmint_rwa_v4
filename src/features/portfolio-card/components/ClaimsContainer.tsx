import React from 'react';
import Image from 'next/image';
import { Button } from '@/components/ui/button';
import { BodyText, LargeText } from '@/components/ui/typography';

const ClaimsContainer = () => (
  <div className="bg-card rounded-lg p-6 mt-4 border border-border shadow-sm mb-6">
    {/* Header Row */}
    <div className="flex items-center gap-4 mb-6">
      <div className="w-12 h-12 rounded-full overflow-hidden border border-border">
        <Image 
          src="/images/restaurant-interior.jpg" 
          alt="Sunset Grill" 
          width={48} 
          height={48} 
          className="object-cover w-full h-full" 
        />
      </div>
      <div>
        <LargeText className="font-semibold leading-tight">Sunset Grill</LargeText>
        <BodyText className="text-sm text-muted-foreground">- RMOT-SNG</BodyText>
      </div>
    </div>
    {/* P&L Section */}
    <div className="mb-6">
      <BodyText className="font-semibold mb-2">P&amp;L (This Holding):</BodyText>
      <div className="flex flex-col gap-2 pl-2">
        <div className="flex justify-between">
          <BodyText className="text-muted-foreground">Dividends Claimed</BodyText>
          <BodyText className="text-green-500 font-semibold">+$150.00</BodyText>
        </div>
        <div className="flex justify-between">
          <BodyText className="text-muted-foreground">Unrealized Gain</BodyText>
          <BodyText className="text-green-500 font-semibold">+$350.00 <span className="text-sm">(+17.5%)</span></BodyText>
        </div>
      </div>
    </div>
    {/* Claimable Earnings */}
    <div className="mb-6">
      <BodyText className="font-semibold mb-2">Claimable Earnings</BodyText>
      <div className="flex justify-between items-center pl-2 mb-3">
        <BodyText className="text-muted-foreground">Available Profit Share (Q2 2025)</BodyText>
        <BodyText className="font-semibold">$80.00</BodyText>
      </div>
      <Button className="w-full bg-primary hover:bg-primary/90 text-primary-foreground font-semibold text-base h-11">
        Claim $80.00
      </Button>
    </div>
    {/* Key Dates */}
    <div className="mb-4">
      <BodyText className="font-semibold mb-2">Key Dates</BodyText>
      <div className="flex justify-between pl-2">
        <BodyText className="text-muted-foreground">Lock-up Ends</BodyText>
        <BodyText className="text-muted-foreground">(Expired)</BodyText>
      </div>
      <div className="flex justify-between pl-2">
        <BodyText className="text-muted-foreground">Next Expected Dividend</BodyText>
        <BodyText className="text-muted-foreground">Est. Q1 2024</BodyText>
      </div>
    </div>
    {/* Transaction History Link */}
    <div className="mt-4 text-center">
      <a href="#" className="text-sm text-muted-foreground hover:text-primary underline">
        View All Transaction History for this Asset (RMOT-SNG)
      </a>
    </div>
  </div>
);

export default ClaimsContainer; 