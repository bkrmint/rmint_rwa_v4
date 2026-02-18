import React from 'react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';

interface InvestmentCardProps {
  amount: string;
  investorsText: string;
  className?: string;
}

export function InvestmentCard({ amount, investorsText, className }: InvestmentCardProps) {
  return (
    <div 
      className={cn(
        "relative w-full rounded-2xl p-5 pt-10 pb-8 overflow-hidden", 
        className
      )}
    >
      {/* Decorative frame/border - styled to match the fancy ornate border in the image */}
      <div className="absolute inset-0 bg-gradient-to-b from-primary/40 via-primary/60 to-primary/80 opacity-90">
        <div className="absolute inset-[6px] rounded-xl bg-card"></div>
        
        {/* Decorative corners */}
        <div className="absolute top-1 left-4 w-8 h-6 border-t-2 border-l-2 border-primary rounded-tl-lg"></div>
        <div className="absolute top-1 right-4 w-8 h-6 border-t-2 border-r-2 border-primary rounded-tr-lg"></div>
        <div className="absolute bottom-1 left-4 w-8 h-6 border-b-2 border-l-2 border-primary rounded-bl-lg"></div>
        <div className="absolute bottom-1 right-4 w-8 h-6 border-b-2 border-r-2 border-primary rounded-br-lg"></div>
        
        {/* Decorative swirls */}
        <div className="absolute top-0 left-12 w-4 h-4 border-2 border-primary rounded-full"></div>
        <div className="absolute top-0 right-12 w-4 h-4 border-2 border-primary rounded-full"></div>
        <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-8 h-4 border-2 border-primary rounded-full border-b-0"></div>
      </div>
      
      {/* Content */}
      <div className="relative z-10 flex flex-col items-center">
        <span className="text-primary/80 text-[12px] font-medium mb-1">Total Investment Received</span>
        <h2 className="text-2xl font-bold text-card-foreground mb-1">{amount}</h2>
        <span className="text-primary-foreground text-[12px] mb-5">{investorsText}</span>
        
        <div className="grid grid-cols-2 gap-4 w-full">
          <Button 
            className="text-[12px] font-medium"
            variant="default"
            size="sm"
          >
            Equity
          </Button>
          <Button 
            className="text-[12px] font-medium border border-border/40"
            variant="secondary"
            size="sm"
          >
            Debt
          </Button>
        </div>
      </div>
    </div>
  );
}
