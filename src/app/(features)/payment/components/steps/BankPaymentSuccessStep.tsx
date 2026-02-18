'use client';

import { useAtom } from 'jotai';
import { Clock } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
  currentStepAtom,
  bankAccountDetailsAtom,
  transactionIdAtom
} from '../../_atoms/flowState.atoms';
import { paymentAmountDisplayAtom } from '../../_atoms/amount.atoms';

export function BankPaymentSuccessStep() {
  const [, setCurrentStep] = useAtom(currentStepAtom);
  const [amountDisplay] = useAtom(paymentAmountDisplayAtom);
  const [bankAccountDetails] = useAtom(bankAccountDetailsAtom);
  const [transactionId] = useAtom(transactionIdAtom);

  const handleBackToDashboard = () => {
    // In a real app, this would navigate to the dashboard
    // For now, just reset to the beginning
    setCurrentStep('ENTER_AMOUNT');
  };

  // Format bank account number for display
  const maskedAccountNumber = bankAccountDetails?.accountNumber 
    ? `********${bankAccountDetails.accountNumber.slice(-4)}` 
    : '********7862'; // Fallback masked account
  
  const bankName = bankAccountDetails?.bank || 'Chase Bank';
  
  // Generate a payment reference ID if not available
  const paymentRefId = transactionId || `Your_Internal_Payment_Ref_${Math.floor(10000 + Math.random() * 90000)}`;
  const stripeChargeId = `pi_${Array(6).fill(0).map(() => String.fromCharCode(97 + Math.floor(Math.random() * 26))).join('')}`;

  return (
    <Card className="w-full max-w-lg mx-auto">
      <CardHeader className="text-center">
        <CardTitle className="text-xl font-semibold">Payment Initiated!</CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="flex flex-col items-center space-y-4">
          <div className="h-16 w-16 rounded-full bg-primary/10 flex items-center justify-center">
            <Clock className="h-10 w-10 text-primary" />
          </div>
          <p className="text-base text-center">
            Your bank transfer <span className="text-rose-500">of</span> ${amountDisplay || '100.00'} <span className="text-rose-500">from</span> {bankName} ({maskedAccountNumber})
            has been successfully initiated via Stripe.
          </p>
        </div>

        <div className="border-t border-b border-border py-6 space-y-1">
          <h3 className="text-base font-semibold mb-4 text-primary">WHAT HAPPENS NEXT:</h3>
          <div className="space-y-6">
            <div className="flex">
              <div className="w-6 mr-2 text-right font-bold">1.</div>
              <div>
                <span className="font-medium">Funds Clearing:</span> It will take approximately <span className="text-blue-600">1-5</span> business days <span className="text-rose-500">for</span> the funds <span className="text-rose-500">to</span> clear <span className="text-rose-500">from</span> your bank.
              </div>
            </div>
            <div className="flex">
              <div className="w-6 mr-2 text-right font-bold">2.</div>
              <div>
                <span className="font-medium">Notification:</span> We will notify you via email (<span className="text-rose-500">and in-</span>app) once the funds have been successfully received.
              </div>
            </div>
            <div className="flex">
              <div className="w-6 mr-2 text-right font-bold">3.</div>
              <div>
                <span className="font-medium">Token Delivery:</span> Your [Tokens/Service] will <span className="text-rose-500">then</span> be processed <span className="text-rose-500">and</span> sent <span className="text-rose-500">to</span> your account/wallet.
              </div>
            </div>
          </div>
        </div>

        <div className="space-y-2 text-sm">
          <div className="flex justify-between">
            <span className="text-muted-foreground">Payment ID:</span>
            <span className="font-medium">[{paymentRefId}]</span>
          </div>
          <div className="flex justify-between">
            <span className="text-muted-foreground">Stripe Charge ID (Optional <span className="text-rose-500">to show</span>):</span>
            <span className="font-medium">[{stripeChargeId}]</span>
          </div>
        </div>

        <p className="text-center text-sm mt-4">
          You can <span className="text-rose-500">check</span> the status <span className="text-rose-500">of</span> your <span className="text-rose-500">order in</span> your dashboard.
        </p>

        <div className="pt-4">
          <Button onClick={handleBackToDashboard} className="w-full py-3 text-base font-semibold">
            Okay, Got It / Back <span className="text-rose-500">to</span> Dashboard
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
