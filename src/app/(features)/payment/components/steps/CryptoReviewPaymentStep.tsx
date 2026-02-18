'use client';

import { useAtom } from 'jotai';
import { ArrowLeft, Loader2, AlertTriangle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { currentStepAtom, paymentSuccessAtom, paymentMessageAtom, isCryptoPaymentProcessingAtom, transactionIdAtom, transactionTimestampAtom, paymentFailureReasonAtom } from '../../_atoms/flowState.atoms';
import { paymentAmountDisplayAtom } from '../../_atoms/amount.atoms';
import { connectedWalletAtom, selectedTokenDetailsAtom, paymentAmountInSelectedTokenAtom } from '../../_atoms/crypto.atoms';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Separator } from '@/components/ui/separator';
import { useState } from 'react';

export function CryptoReviewPaymentStep() {
  const [, setCurrentStep] = useAtom(currentStepAtom);
  const [paymentAmountUSD] = useAtom(paymentAmountDisplayAtom);
  const [connectedWallet] = useAtom(connectedWalletAtom);
  const [selectedToken] = useAtom(selectedTokenDetailsAtom);
  const [paymentAmountToken] = useAtom(paymentAmountInSelectedTokenAtom);
  const [, setPaymentSuccess] = useAtom(paymentSuccessAtom);
  const [, setPaymentMessage] = useAtom(paymentMessageAtom);
  const [, setPaymentFailureReason] = useAtom(paymentFailureReasonAtom);
  const [isProcessing, setIsProcessing] = useAtom(isCryptoPaymentProcessingAtom);
  const [, setTransactionId] = useAtom(transactionIdAtom);
  const [, setTransactionTimestamp] = useAtom(transactionTimestampAtom);
  const [error, setError] = useState<string | null>(null);

  const handleBack = () => {
    if (isProcessing) return;
    setError(null);
    setCurrentStep('ENTER_AMOUNT');
  };

  const handleConfirmPayment = async () => {
    if (!selectedToken || !connectedWallet || !paymentAmountToken) {
      setError('Missing payment details. Please go back and verify your selections.');
      return;
    }
    setError(null);
    setIsProcessing(true);

    // Simulate wallet interaction delay
    await new Promise(resolve => setTimeout(resolve, 2500 + Math.random() * 1500)); // Adjusted delay slightly

    // Simulate different outcomes
    const outcomeRandom = Math.random();
    let isSuccess = false;
    let userRejected = false;
    let failureReason = ''; // Variable to hold the specific reason

    if (outcomeRandom > 0.7) { // ~30% chance of success
      isSuccess = true;
    } else if (outcomeRandom > 0.3) { // ~40% chance of user rejection
      userRejected = true;
    } else { // ~30% chance of other failure
      isSuccess = false;
      userRejected = false;
      // Simulate different types of other failures
      if (Math.random() > 0.5) {
        failureReason = 'Transaction reverted by EVM. Check gas or contract conditions.';
      } else {
        failureReason = 'Network congestion. The transaction timed out.';
      }
    }

    setPaymentSuccess(isSuccess);

    if (userRejected) {
      // setPaymentMessage('Payment was rejected from your wallet.'); // Message handled by CryptoPaymentRejectedStep
      setTransactionId(null);
      setTransactionTimestamp(null);
      setIsProcessing(false);
      setCurrentStep('CRYPTO_PAYMENT_REJECTED');
      return;
    }

    if (isSuccess) {
      const mockTxId = `0x${Array(40).fill(0).map(() => Math.floor(Math.random() * 16).toString(16)).join('')}`;
      setTransactionId(mockTxId);
      setTransactionTimestamp(new Date());
      setPaymentMessage(
        `Successfully sent ${paymentAmountToken.toFixed(6)} ${selectedToken.symbol} for $${paymentAmountUSD}.`
      );
      setIsProcessing(false);
      setCurrentStep('PAYMENT_OUTCOME'); // Success still goes to generic outcome
    } else { // Other failures (not user rejection)
      setTransactionId(null); 
      setTransactionTimestamp(null); 
      setPaymentFailureReason(failureReason); // Set the specific reason
      // setPaymentMessage is not needed here as CryptoPaymentFailedStep will display the reason
      setIsProcessing(false);
      setCurrentStep('CRYPTO_PAYMENT_FAILED'); // Navigate to the new failed step
    }
    // setIsProcessing(false); // Moved up into branches
    // setCurrentStep('PAYMENT_OUTCOME'); // Moved up into branches
  };

  const handleCancelPayment = () => {
    setIsProcessing(false);
    setError('Payment cancelled by user.');
  };

  if (!selectedToken || !connectedWallet || !paymentAmountToken) {
    return (
      <Card className="w-full max-w-md mx-auto">
        <CardHeader>
          <CardTitle className="text-xl font-semibold text-destructive">Error</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground">
            Missing payment information. Please 
            <Button variant="link" className="p-0 h-auto text-base" onClick={handleBack}>go back</Button> 
            and complete your selection.
          </p>
        </CardContent>
      </Card>
    );
  }

  const WalletIcon = connectedWallet.IconComponent;
  const TokenIcon = selectedToken.IconComponent;

  return (
    <Card className="w-full max-w-md mx-auto">
      <CardHeader>
        <div className="flex items-center mb-2">
          <Button variant="ghost" size="icon" onClick={handleBack} disabled={isProcessing} className="mr-2 h-8 w-8">
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <CardTitle className="text-xl font-semibold">Confirm Payment</CardTitle>
        </div>
        <CardDescription className="text-base">Please review your cryptocurrency payment details below.</CardDescription>
      </CardHeader>

      <CardContent className="space-y-6">
        {error && (
          <Alert variant="destructive" className="mb-4">
            <AlertTriangle className="h-4 w-4" />
            <AlertTitle>Error</AlertTitle>
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}

        {!isProcessing ? (
          <div className="space-y-4">
            <div className="flex flex-col space-y-1.5">
              <span className="text-base text-muted-foreground">Payment Amount (USD)</span>
              <span className="text-2xl font-semibold">${paymentAmountUSD}</span>
            </div>
            <Separator />
            <div className="flex items-center">
              {TokenIcon && <TokenIcon className="h-6 w-6 mr-2 text-muted-foreground" />}
              <div className="flex-1">
                <span className="text-base text-muted-foreground">Paying with</span>
                <p className="font-semibold">
                  {paymentAmountToken.toFixed(6)} {selectedToken.symbol} <span className="text-xs">({selectedToken.name})</span>
                </p>
              </div>
            </div>
            <div className="flex items-center">
              {WalletIcon && <WalletIcon className="h-6 w-6 mr-2 text-muted-foreground" />}
              <div className="flex-1">
                <span className="text-base text-muted-foreground">From Wallet</span>
                <p className="font-semibold">
                  {connectedWallet.providerName} 
                  <span className="text-xs font-mono ml-1">({connectedWallet.address.substring(0,6)}...{connectedWallet.address.substring(connectedWallet.address.length - 4)})</span>
                </p>
              </div>
            </div>
          </div>
        ) : (
          <div className="space-y-4 py-4 text-center">
            <div className="flex justify-center mb-4">
              <Loader2 className="h-12 w-12 animate-spin text-primary" />
            </div>
            <p className="text-base font-medium text-foreground">
              Please confirm the transaction in your {connectedWallet.providerName} wallet.
            </p>
            <p className="text-sm text-muted-foreground">Waiting for confirmation...</p>
          </div>
        )}
      </CardContent>

      <CardFooter className="flex flex-col pt-2">
        {!isProcessing ? (
          <Button onClick={handleConfirmPayment} className="w-full py-3 text-base font-semibold" disabled={!!error}>
            Confirm & Proceed
          </Button>
        ) : (
          <Button variant="outline" onClick={handleCancelPayment} className="w-full py-3 text-base font-semibold">
            Cancel Payment
          </Button>
        )}
      </CardFooter>
    </Card>
  );
}
