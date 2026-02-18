'use client';

import { useAtom } from 'jotai';
import { paymentAmountAtom, paymentAmountDisplayAtom } from '@/app/(features)/payment/_atoms/amount.atoms';
import { currentStepAtom, paymentErrorAtom } from '@/app/(features)/payment/_atoms/flowState.atoms';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useState, FormEvent } from 'react';

export function EnterAmountStep() {
  const [, setPaymentAmountNumber] = useAtom(paymentAmountAtom);
  const [amountDisplay, setAmountDisplay] = useAtom(paymentAmountDisplayAtom);
  const [, setCurrentStep] = useAtom(currentStepAtom);
  const [, setGlobalError] = useAtom(paymentErrorAtom); // For global errors, not used here directly yet
  const [localError, setLocalError] = useState<string | null>(null);

  const handleAmountChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    // Basic validation: allow numbers, one decimal point, up to 2 decimal places
    if (/^\d*\.?\d{0,2}$/.test(value) || value === '') {
      setAmountDisplay(value);
      setLocalError(null); // Clear error on valid input
    }
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    setGlobalError(null); // Clear any previous global errors
    setLocalError(null);

    const parsedAmount = parseFloat(amountDisplay);

    if (isNaN(parsedAmount) || parsedAmount <= 0) {
      setLocalError('Please enter a valid amount greater than zero.');
      return;
    }

    if (parsedAmount > 1000000) { // Example upper limit
        setLocalError('Amount cannot exceed $1,000,000.');
        return;
    }

    setPaymentAmountNumber(parsedAmount);
    setCurrentStep('SELECT_METHOD');
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-medium mb-1">Enter Amount</h2>
        <p className="text-sm text-muted-foreground">Specify the amount you wish to process.</p>
      </div>
      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="amount" className="font-medium">Amount</Label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 pl-4 flex items-center text-foreground font-medium">$</span>
              <Input
                id="amount"
                type="text"
                value={amountDisplay}
                onChange={handleAmountChange}
                placeholder="0.00"
                className="pl-8 py-6 text-lg border-2 rounded-lg" 
                required
                aria-describedby={localError ? "amount-error" : undefined}
              />
            </div>
            {localError && (
              <p id="amount-error" className="text-sm text-destructive">
                {localError}
              </p>
            )}
          </div>
        </div>
        <Button 
          type="submit" 
          className="w-full py-6 rounded-lg bg-orange-400 hover:bg-orange-500 text-white font-medium text-base"
          variant="default"
        >
          Continue
        </Button>
      </form>
    </div>
  );
}
