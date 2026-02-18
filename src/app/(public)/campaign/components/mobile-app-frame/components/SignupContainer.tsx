import React from 'react';
import { Button } from '@/components/ui/button';

export function SignupContainer() {
  return (
    <div className="w-full flex flex-col items-center bg-card rounded-lg border border-border p-4">
      <div className="flex w-full gap-3">
        <Button className="flex-1" variant="default" size="lg">
          Invest
        </Button>
        <Button className="flex-1" variant="secondary" size="lg">
          Know More
        </Button>
      </div>
    </div>
  );
} 