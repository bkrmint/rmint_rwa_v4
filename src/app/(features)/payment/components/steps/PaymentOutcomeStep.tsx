'use client';

import { useAtom } from 'jotai';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  paymentSuccessAtom,
  paymentMessageAtom,
  currentStepAtom,
  transactionIdAtom,
  transactionTimestampAtom,
  wantsToMakeAnotherPaymentAtom,
} from '../../_atoms/flowState.atoms';
import { selectedPaymentMethodAtom } from '../../_atoms/method.atoms';
import { paymentAmountAtom } from '../../_atoms/amount.atoms';
import {
  resetCryptoAtoms as _resetCryptoAtoms,
  selectedTokenDetailsAtom,
  connectedWalletAtom,
  paymentAmountInSelectedTokenAtom,
} from '../../_atoms/crypto.atoms';
import { resetBankAtoms } from '../../_atoms/bank.atoms';
import { CheckCircle2, AlertTriangle, Copy, ExternalLink } from 'lucide-react';
import { Separator } from '@/components/ui/separator';
import Link from 'next/link';

export function PaymentOutcomeStep() {
  const [success, setPaymentSuccessOutcome] = useAtom(paymentSuccessAtom);
  const [message, setPaymentMessageOutcome] = useAtom(paymentMessageAtom);
  const [paymentMethod, setSelectedPaymentMethod] = useAtom(selectedPaymentMethodAtom);
  const [txId, setTransactionId] = useAtom(transactionIdAtom);
  const [txTimestamp, setTransactionTimestamp] = useAtom(transactionTimestampAtom);
  const [selectedToken] = useAtom(selectedTokenDetailsAtom);
  const [connectedWallet] = useAtom(connectedWalletAtom);
  const [amountInToken] = useAtom(paymentAmountInSelectedTokenAtom);
  const [paymentUSD, setPaymentAmount] = useAtom(paymentAmountAtom);

  const [, setCurrentStep] = useAtom(currentStepAtom);
  const [, setWantsToMakeAnotherPayment] = useAtom(wantsToMakeAnotherPaymentAtom);

  console.log('--- PaymentOutcomeStep Debug ---');
  console.log('success:', success);
  console.log('paymentMethod:', paymentMethod);
  console.log('txId:', txId);
  console.log('selectedToken:', selectedToken);
  console.log('connectedWallet:', connectedWallet);
  console.log('amountInToken:', amountInToken);
  console.log('txTimestamp:', txTimestamp);
  console.log('generic message atom:', message);
  console.log('paymentUSD:', paymentUSD);
  console.log('------------------------------');

  const handleMakeAnotherPayment = () => {
    console.log('"Make Another Payment (Optional)" button clicked.');
    // // Reset all relevant payment atoms for a fresh start
    // setSelectedPaymentMethod(null); // Use direct setter
    // setPaymentAmount(0); // Use direct setter, assuming 0 is the initial/reset state for amount
    // resetCryptoAtoms(); // This function is correctly defined and exported
    // resetBankAtoms(); // Assuming this is also correctly defined if used
    //
    // // Reset outcome state using dedicated setters
    // setPaymentSuccessOutcome(null);
    // setPaymentMessageOutcome('');
    // setTransactionId(null); // Use correct setter
    // setTransactionTimestamp(null); // Use correct setter
    //
    // setWantsToMakeAnotherPayment(true); // Signal intent to reset at a higher level if needed
    // setCurrentStep('ENTER_AMOUNT'); // Corrected to a valid step from PaymentStep type
  };

  const formatTimestamp = (date: Date | null) => {
    if (!date) return 'N/A';
    return date.toLocaleString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: 'numeric',
      minute: '2-digit',
      hour12: true,
    });
  };

  const handleCopyTxId = () => {
    if (txId) {
      navigator.clipboard.writeText(txId).then(() => {
        // Maybe show a small toast/feedback: "Copied!"
        console.log('TX ID copied to clipboard');
      });
    }
  };

  // Render Crypto Success Details
  if (success && paymentMethod === 'crypto' && txId && selectedToken && connectedWallet && amountInToken) {
    const TokenIcon = selectedToken.IconComponent;
    const WalletIcon = connectedWallet.IconComponent;

    return (
      <Card className="w-full max-w-lg mx-auto">
        <CardHeader className="text-center items-center pt-8">
          <CheckCircle2 className="h-16 w-16 text-green-500 mb-3" />
          <CardTitle className="text-2xl font-bold">Payment Successful!</CardTitle>
          <CardDescription className="text-base pt-1">
            Your payment of <span className="font-semibold text-red-600">${paymentUSD?.toFixed(2)}</span> has been confirmed.
          </CardDescription>
        </CardHeader>
        <CardContent className="px-6 py-4 space-y-5">
          <Separator />
          <div className="space-y-1">
            <h3 className="text-sm font-semibold text-muted-foreground tracking-wide uppercase">SUMMARY</h3>
          </div>
          <div className="space-y-2.5 text-sm">
            <div className="flex justify-between">
              <span className="text-muted-foreground">Amount:</span>
              <span className="font-medium text-foreground">${paymentUSD?.toFixed(2)}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-muted-foreground">Paid with:</span>
              <div className="flex items-center font-medium text-foreground">
                {TokenIcon && <TokenIcon className="h-4 w-4 mr-1.5 opacity-80" />}
                {amountInToken.toFixed(selectedToken.symbol === 'BTC' ? 8 : 6)} {selectedToken.symbol} <span className="text-xs ml-1 text-muted-foreground">({selectedToken.name})</span>
              </div>
            </div>
            <div className="flex justify-between items-center">
              <span className="font-semibold text-red-600">From Wallet:</span>
              <div className="flex items-center font-medium text-foreground">
                {WalletIcon && <WalletIcon className="h-4 w-4 mr-1.5 opacity-80" />}
                {connectedWallet.providerName} <span className="text-xs ml-1 text-muted-foreground font-mono">({connectedWallet.address.substring(0,6)}...{connectedWallet.address.substring(connectedWallet.address.length - 4)})</span>
              </div>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-muted-foreground">Transaction ID:</span>
              <div className="flex items-center font-mono text-xs text-foreground">
                {txId.substring(0,10)}...{txId.substring(txId.length - 8)}
                <Button variant="ghost" size="icon" className="h-6 w-6 ml-1.5" onClick={handleCopyTxId} title="Copy Transaction ID">
                  <Copy className="h-3.5 w-3.5" />
                </Button>
                {/* Placeholder for explorer link - replace with actual link based on network/txId */}
                <Button variant="ghost" size="icon" className="h-6 w-6" title="View on Explorer (Not Implemented)" asChild>
                  <a href={`#explorer-link-for-${txId}`} target="_blank" rel="noopener noreferrer">
                    <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                </Button>
              </div>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Status:</span>
              <span className="font-medium text-green-600">Confirmed</span>
            </div>
            <div className="flex justify-between">
              <span className="font-semibold text-red-600">Timestamp:</span>
              <span className="font-medium text-foreground">{formatTimestamp(txTimestamp)}</span>
            </div>
          </div>
          <Separator />
          <p className="text-xs text-muted-foreground text-center pt-2">
            A confirmation has also been sent to your email (if provided).
          </p>
        </CardContent>
        <CardFooter className="flex flex-col space-y-3 px-6 pb-8 pt-4">
          <Button 
            variant="link" 
            className="w-full py-2.5 text-base font-semibold text-red-600 hover:text-red-700 dark:text-red-500 dark:hover:text-red-400"
            asChild
          >
            <Link href="/dashboard">View Order Details / Go to Dashboard</Link>
          </Button>
          <Button 
            variant="outline" 
            onClick={handleMakeAnotherPayment} 
            className="w-full py-2.5"
          >
            Make Another Payment (Optional)
          </Button>
        </CardFooter>
      </Card>
    );
  }

  // Default outcome display (for failures or non-crypto successes)
  return (
    <Card className="w-full max-w-md mx-auto">
      <CardHeader className="items-center text-center">
        {success ? (
          <CheckCircle2 className="h-12 w-12 text-green-500 mb-2" />
        ) : (
          <AlertTriangle className="h-12 w-12 text-destructive mb-2" />
        )}
        <CardTitle className={`text-2xl ${success ? 'text-foreground' : 'text-destructive'}`}>
          {success ? 'Payment Successful' : 'Payment Failed'}
        </CardTitle>
      </CardHeader>
      <CardContent className="text-center">
        <p className="text-muted-foreground mb-6">{message}</p>
        {success ? (
          <Button onClick={handleMakeAnotherPayment} className="w-full">
            Done
          </Button>
        ) : (
          <Button onClick={() => setCurrentStep('CHOOSE_METHOD')} className="w-full">
            Try Again
          </Button>
        )}
        {/* Redundant 'Make Another Payment' for general success, specific one is above for crypto */}
        {/* {success && paymentMethod !== 'CRYPTO' && (
          <Button variant="link" onClick={handleMakeAnotherPayment} className="mt-2 w-full">
            Make Another Payment
          </Button>
        )} */}
      </CardContent>
    </Card>
  );
}
