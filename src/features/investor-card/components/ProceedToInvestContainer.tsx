"use client";
import React from 'react';
import { Button } from '@/components/ui/button';

export function ProceedToInvestContainer() {
  return (
    <div className="w-full flex flex-col items-center bg-card rounded-lg border border-border p-6">
      <div className="flex flex-row items-center justify-center">
        <Button 
          variant="default" 
          size="lg"
          className="h-12 w-[180px] text-lg font-semibold"
        >
          Proceed to Invest
        </Button>
      </div>
    </div>
  );
} 