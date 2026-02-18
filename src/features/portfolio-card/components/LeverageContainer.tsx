import React from 'react';
import { Button } from '@/components/ui/button';
import { BodyText, LargeText } from '@/components/ui/typography';

const LeverageContainer = () => (
  <div className="bg-card rounded-lg p-6 border border-border shadow-sm">
    <LargeText className="font-semibold mb-6 text-primary">Leverage or Trade Your RMOT-SNG</LargeText>
    <div className="flex flex-col gap-4">
      <Button className="w-full bg-primary hover:bg-primary/90 text-primary-foreground font-semibold text-base h-11">
        Use 2,500 RMOT-SNG to Borrow RMUSD
      </Button>
      <div className="flex justify-between text-sm px-1">
        <BodyText className="text-muted-foreground">Max Borrowable (Est.):</BodyText>
        <BodyText className="font-semibold">$1,250 RMUSD (at 50% LTV)</BodyText>
      </div>
      <Button className="w-full h-11" disabled variant="outline">
        Stake RMOT-SNG
      </Button>
      <BodyText className="text-sm text-muted-foreground px-1">
        (Staking for RMOTs not yet available)
      </BodyText>
      <Button className="w-full h-11 border-primary text-primary font-semibold text-base" variant="outline">
        Swap RMOT-SNG on RMINT DEX
      </Button>
      <div className="flex justify-between text-sm px-1">
        <BodyText className="text-muted-foreground">Current DEX Price (RMOT-SNG/RMUSD):</BodyText>
        <BodyText className="font-semibold">$0.98</BodyText>
      </div>
    </div>
  </div>
);

export default LeverageContainer; 