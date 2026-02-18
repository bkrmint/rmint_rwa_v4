'use client';

import { useAtom } from 'jotai';
import { ArrowLeft, InfoIcon } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Separator } from '@/components/ui/separator';
import { currentStepAtom, paymentErrorAtom, isPaymentLoadingAtom, paymentFailureReasonAtom, paymentErrorCodeAtom, bankAccountDetailsAtom, paymentMessageAtom, paymentSuccessAtom, transactionIdAtom } from '../../_atoms/flowState.atoms';
import { paymentAmountDisplayAtom } from '../../_atoms/amount.atoms';
import { selectedBankAccountDetailsAtom, selectedPaymentMethodAtom } from '../../_atoms/method.atoms';

export function BankAuthorizationReviewStep() {
  const [currentStep, setCurrentStep] = useAtom(currentStepAtom);
  const [isLoading, setIsLoading] = useAtom(isPaymentLoadingAtom);
  const [, setError] = useAtom(paymentErrorAtom);
  const [, setPaymentFailureReason] = useAtom(paymentFailureReasonAtom);
  const [, setPaymentErrorCode] = useAtom(paymentErrorCodeAtom);
  const [, setBankAccountDetails] = useAtom(bankAccountDetailsAtom);
  const [, setPaymentMessage] = useAtom(paymentMessageAtom);
  const [, setPaymentSuccess] = useAtom(paymentSuccessAtom);
  const [, setTransactionId] = useAtom(transactionIdAtom);
  const [amountDisplay] = useAtom(paymentAmountDisplayAtom);
  const [selectedBankAccount] = useAtom(selectedBankAccountDetailsAtom);
  const [selectedMethod, setSelectedMethod] = useAtom(selectedPaymentMethodAtom);

  const companyName = "Your Company Name"; // Placeholder

  if (selectedMethod !== 'bank' || !selectedBankAccount) {
    // This should ideally not happen if navigation is correct
    // Redirect back or show an error
    if (currentStep === 'BANK_AUTHORIZATION_REVIEW'){
      setSelectedMethod(null); // Clear selection to avoid loops
      setCurrentStep('SELECT_METHOD');
    }
    return <div className="text-destructive p-4">Error: Bank details not found. Please select a bank account.</div>;
  }

  const handleAuthorizePayment = async () => {
    setIsLoading(true);
    setError(null);
    
    // Save bank account details to atom for the failure screen to use
    setBankAccountDetails({
      bank: selectedBankAccount.bankName,
      accountNumber: selectedBankAccount.accountLast4
    });
    
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 2000));
    
    // Simulate different outcomes with random probability
    const outcome = Math.random();
    
    if (outcome > 0.3) { // 70% chance of success (increased from 40%)
      // Success scenario
      console.log('Payment authorized for:', amountDisplay, 'from', selectedBankAccount.bankName);
      setPaymentSuccess(true);
      setPaymentMessage(`Successfully authorized payment of $${amountDisplay} from your ${selectedBankAccount.bankName} account.`);
      
      // Generate mock Stripe transaction ID
      const mockTxId = `pi_${Array(6).fill(0).map(() => String.fromCharCode(97 + Math.floor(Math.random() * 26))).join('')}`;
      setTransactionId(mockTxId);
      
      // Use the dedicated bank success screen instead of generic outcome
      setCurrentStep('BANK_PAYMENT_SUCCESS');
    } else { // 60% chance of failure
      setPaymentSuccess(false);
      
      // Different types of failures
      if (outcome > 0.3) { // 30% chance - insufficient funds
        setPaymentFailureReason('Stripe Error: Your bank account could not be debited due to insufficient funds. Please ensure you have enough balance or try another payment method.');
        setPaymentErrorCode('stripe_insufficient_funds');
      } else if (outcome > 0.1) { // 20% chance - authorization failure
        setPaymentFailureReason('Stripe Error: Your bank account could not be debited. Please check your account details or try another payment method.');
        setPaymentErrorCode('stripe_charge_error_code');
      } else { // 10% chance - account closed or restricted
        setPaymentFailureReason('Stripe Error: This bank account appears to be closed or restricted. Please use a different account or payment method.');
        setPaymentErrorCode('stripe_account_closed');
      }
      
      setCurrentStep('BANK_PAYMENT_FAILED');
    }
    
    setIsLoading(false);
  };

  const handleBack = () => {
    setCurrentStep('SELECT_METHOD');
  };

  const handleCancel = () => {
    // Potentially clear payment state atoms if needed
    setSelectedMethod(null);
    setCurrentStep('ENTER_AMOUNT');
  };

  return (
    <Card className="w-full max-w-md mx-auto">
      <CardHeader className="bg-muted/30">
        <div className="flex items-center space-x-3 mb-4">
          <Button variant="ghost" size="icon" onClick={handleBack} disabled={isLoading} className="hover:bg-muted">
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <CardTitle className="text-xl font-semibold">Review Your Bank Payment</CardTitle>
        </div>
      </CardHeader>
      <CardContent className="p-6 space-y-6">
        <div>
          <p className="text-base text-muted-foreground mb-1">You are about to authorize a payment of:</p>
          <p className="text-3xl font-semibold text-primary">${amountDisplay}</p>
        </div>
        
        <Separator />

        <div className="space-y-3 text-sm">
          <div className="flex justify-between">
            <span className="text-muted-foreground">From:</span>
            <span className="font-medium text-right">{selectedBankAccount.bankName} ({`********${selectedBankAccount.accountLast4.slice(-4)}`} • {selectedBankAccount.accountType})</span>
          </div>
          <div className="flex justify-between">
            <span className="text-muted-foreground">To:</span>
            <span className="font-medium">{companyName}</span>
          </div>
        </div>

        <Separator />

        <Alert variant="default" className="bg-blue-50 border-blue-200 text-blue-800">
          <InfoIcon className="h-5 w-5 text-blue-600" />
          <AlertTitle className="font-semibold">IMPORTANT: ACH Bank Transfer</AlertTitle>
          <AlertDescription className="text-xs leading-relaxed">
            This payment will be processed as an ACH bank transfer via Stripe (or similar processor). 
            Funds typically take 1-5 business days to clear. Your [Tokens/Service] will be credited/sent to your 
            specified wallet/account AFTER the funds have successfully cleared. You will be notified upon completion.
          </AlertDescription>
        </Alert>

        <p className="text-xs text-muted-foreground">
          By clicking &quot;Authorize Payment&quot;, you agree to initiate this ACH debit from your selected bank account and understand the processing timeline. 
          <Button variant="link" className="p-0 h-auto text-xs text-primary hover:underline ml-1">Terms & Conditions</Button>
        </p>

        <div className="space-y-3 pt-4">
          <Button 
            onClick={handleAuthorizePayment} 
            disabled={isLoading} 
            className="w-full py-3 text-base font-semibold"
          >
            {isLoading ? 'Processing...' : `Authorize Payment ($${amountDisplay})`}
          </Button>
          <Button 
            variant="ghost" 
            onClick={handleCancel} 
            disabled={isLoading} 
            className="w-full text-muted-foreground hover:text-destructive"
          >
            Cancel
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
