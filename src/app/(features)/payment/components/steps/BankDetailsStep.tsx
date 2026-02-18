'use client';

import { useAtom } from 'jotai';
import { useState } from 'react';
import { currentStepAtom, paymentErrorAtom } from '../../_atoms/flowState.atoms';
import { selectedPaymentMethodAtom } from '../../_atoms/method.atoms';
import { Button } from '@/components/ui/button';

export function BankDetailsStep() {
  const [, setCurrentStep] = useAtom(currentStepAtom);
  const [, setError] = useAtom(paymentErrorAtom);
  const [selectedMethod] = useAtom(selectedPaymentMethodAtom);
  const [isProcessing, setIsProcessing] = useState(false);

  const handleContinue = () => {
    if (selectedMethod !== 'bank') {
      setError('Invalid payment method for this step');
      setCurrentStep('ENTER_AMOUNT');
      return;
    }

    setIsProcessing(true);
    // Simulate processing
    setTimeout(() => {
      setIsProcessing(false);
      setCurrentStep('PROCESSING');
    }, 1500);
  };

  const handleBack = () => {
    setCurrentStep('ENTER_AMOUNT');
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-semibold mb-1">Bank Account Details</h2>
        <p className="text-sm text-muted-foreground">Confirm your bank account details</p>
      </div>

      <div className="bg-gray-50 p-4 rounded-lg">
        <p className="text-base mb-2 font-medium">Selected Bank Account</p>
        <div className="p-3 bg-white rounded-md border">
          <p className="font-medium text-base">Chase Bank</p>
          <p className="text-sm text-muted-foreground">******7892 • Checking</p>
        </div>
      </div>

      <div className="space-y-2">
        <p className="text-base font-medium">Important Notes</p>
        <ul className="text-sm text-muted-foreground list-disc pl-5 space-y-1">
          <li>Funds will typically be available within 1-3 business days</li>
          <li>A small verification charge may appear on your account</li>
          <li>This transaction will appear as &quot;RMINT FINANCE&quot; on your statement</li>
        </ul>
      </div>

      <div className="flex flex-col gap-3 pt-2">
        <Button 
          onClick={handleContinue} 
          className="w-full py-3 text-base font-semibold rounded-lg"
          variant="default"
          size="lg"
          disabled={isProcessing}
        >
          {isProcessing ? 'Processing...' : 'Confirm and Continue'}
        </Button>
        <Button 
          onClick={handleBack} 
          variant="outline" 
          size="lg"
          className="w-full"
        >
          Go Back
        </Button>
      </div>
    </div>
  );
}
