'use client';

import { useAtom } from 'jotai';
import { XCircle, Copy } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
  currentStepAtom,
  paymentFailureReasonAtom,
  transactionIdAtom,
} from '../../_atoms/flowState.atoms';
import { paymentAmountDisplayAtom } from '../../_atoms/amount.atoms';
import { connectedWalletAtom, selectedCryptoTokenIdAtom, walletTokensAtom } from '../../_atoms/crypto.atoms';
import { selectedPaymentMethodAtom } from '../../_atoms/method.atoms';

export function CryptoPaymentFailedStep() {
  const [, setCurrentStep] = useAtom(currentStepAtom);
  const [amountDisplay] = useAtom(paymentAmountDisplayAtom);
  const [connectedWallet] = useAtom(connectedWalletAtom);
  const [selectedTokenId] = useAtom(selectedCryptoTokenIdAtom);
  const [walletTokens] = useAtom(walletTokensAtom);
  const [, setSelectedPaymentMethod] = useAtom(selectedPaymentMethodAtom);
  const [failureReason] = useAtom(paymentFailureReasonAtom);
  const [transactionId] = useAtom(transactionIdAtom);

  const selectedToken = walletTokens.find(token => token.id === selectedTokenId);

  const handleRetryPayment = () => {
    setCurrentStep('CRYPTO_REVIEW_PAYMENT');
  };

  const handleChooseDifferentMethod = () => {
    setSelectedPaymentMethod(null);
    setCurrentStep('SELECT_METHOD');
  };

  const handleContactSupport = () => {
    // Placeholder for actual contact support logic (e.g., open mailto, chat widget)
    console.log('Contact Support clicked. Transaction ID:', transactionId);
    alert('Contact support functionality not yet implemented. Please provide them with your transaction ID if available.');
  };
  
  const handleCopyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text).then(() => {
      // Maybe show a small toast or notification of success
      console.log('Copied to clipboard:', text);
    }).catch(err => {
      console.error('Failed to copy to clipboard:', err);
    });
  };

  const walletName = connectedWallet?.providerName || 'N/A';
  const walletAddress = connectedWallet?.address;
  const truncatedAddress = walletAddress
    ? `${walletAddress.substring(0, 6)}...${walletAddress.substring(walletAddress.length - 4)}`
    : 'N/A';

  return (
    <Card className="w-full max-w-lg mx-auto">
      <CardHeader className="bg-muted/30">
        <CardTitle className="text-xl text-center flex-grow text-destructive">Payment Failed</CardTitle>
      </CardHeader>
      <CardContent className="p-6 space-y-6 text-center">
        <div className="flex flex-col items-center space-y-3">
          <XCircle className="h-16 w-16 text-destructive" />
          <p className="text-lg font-medium">
            Unfortunately, your payment could not be processed.
          </p>
        </div>

        <div className="border-t border-b border-border py-4 my-6 space-y-2 text-sm text-left">
          <h3 className="text-xs font-semibold uppercase text-muted-foreground mb-2">Details</h3>
          <div className="flex justify-between">
            <span className="text-muted-foreground">Attempted Amount:</span>
            <span className="font-medium">${amountDisplay || '0.00'}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-muted-foreground">Token:</span>
            <span className="font-medium">
              {selectedToken ? `${selectedToken.name} (${selectedToken.symbol})` : 'N/A'}
            </span>
          </div>
          <div className="flex justify-between">
            <span className="text-muted-foreground">Wallet:</span>
            <span className="font-medium">
              {walletName !== 'N/A' ? `${walletName} (${truncatedAddress})` : 'N/A'}
            </span>
          </div>
          <div className="flex justify-between">
            <span className="text-muted-foreground">Status:</span>
            <span className="font-medium text-destructive">Failed</span>
          </div>
          {failureReason && (
            <div className="flex justify-between">
              <span className="text-muted-foreground">Reason:</span>
              <span className="font-medium text-destructive text-right">{failureReason}</span>
            </div>
          )}
          {transactionId && (
            <div className="flex justify-between items-center">
              <span className="text-muted-foreground">Transaction ID:</span>
              <div className="flex items-center space-x-2">
                <span className="font-mono text-xs font-medium text-foreground break-all">{transactionId}</span>
                <Button variant="ghost" size="icon" className="h-6 w-6" onClick={() => handleCopyToClipboard(transactionId)} title="Copy Transaction ID">
                  <Copy className="h-4 w-4" />
                </Button>
                {/* Placeholder for block explorer link - requires knowing the chain/network */}
                {/* <Button variant="ghost" size="icon" className="h-6 w-6" title="View on Block Explorer">
                  <ExternalLink className="h-4 w-4" />
                </Button> */}
              </div>
            </div>
          )}
        </div>

        <p className="text-sm text-muted-foreground">
          Please try again, or use a different payment method. If the problem persists, contact support.
        </p>

        <div className="space-y-3">
          <Button onClick={handleRetryPayment} className="w-full">
            Retry Payment
          </Button>
          <Button variant="outline" onClick={handleChooseDifferentMethod} className="w-full">
            Choose Different Payment Method
          </Button>
          <Button variant="ghost" onClick={handleContactSupport} className="w-full text-muted-foreground hover:text-foreground">
            Contact Support
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
