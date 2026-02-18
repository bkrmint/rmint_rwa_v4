'use client';

import { useAtom } from 'jotai';
import { AlertTriangle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { currentStepAtom, wantsToMakeAnotherPaymentAtom } from '../../_atoms/flowState.atoms';
import { paymentAmountDisplayAtom } from '../../_atoms/amount.atoms';
import { connectedWalletAtom, selectedCryptoTokenIdAtom, walletTokensAtom } from '../../_atoms/crypto.atoms';
import { selectedPaymentMethodAtom } from '../../_atoms/method.atoms';

export function CryptoPaymentRejectedStep() {
  const [, setCurrentStep] = useAtom(currentStepAtom);
  const [amountDisplay] = useAtom(paymentAmountDisplayAtom);
  const [connectedWallet] = useAtom(connectedWalletAtom);
  const [selectedTokenId] = useAtom(selectedCryptoTokenIdAtom);
  const [walletTokens] = useAtom(walletTokensAtom);
  const [, setSelectedPaymentMethod] = useAtom(selectedPaymentMethodAtom);
  const [, setWantsToMakeAnotherPayment] = useAtom(wantsToMakeAnotherPaymentAtom);

  const selectedToken = walletTokens.find(token => token.id === selectedTokenId);

  const handleTryAgain = () => {
    // Go back to the review step for the same crypto payment
    setCurrentStep('CRYPTO_REVIEW_PAYMENT'); 
  };

  const handleChooseDifferentMethod = () => {
    setSelectedPaymentMethod(null); // Clear current method selection
    setCurrentStep('SELECT_METHOD'); 
  };

  const handleCancelAndGoBack = () => {
    setWantsToMakeAnotherPayment(true); // This will reset the flow via PaymentFlowOrchestrator's useEffect
    setCurrentStep('ENTER_AMOUNT'); // Or could be another initial step depending on desired UX
  };

  const walletName = connectedWallet?.providerName || 'your wallet';
  const walletAddress = connectedWallet?.address;
  const truncatedAddress = walletAddress 
    ? `${walletAddress.substring(0, 6)}...${walletAddress.substring(walletAddress.length - 4)}` 
    : 'N/A';

  return (
    <Card className="w-full max-w-lg mx-auto">
      <CardHeader className="bg-muted/30">
        <div className="flex items-center space-x-3">
          {/* Optional: Back button if it makes sense in this context */}
          {/* <Button variant="ghost" size="icon" onClick={handleCancelAndGoBack} className="hover:bg-muted">
            <ArrowLeft className="h-5 w-5" />
          </Button> */}
          <CardTitle className="text-xl text-center flex-grow">Payment Cancelled</CardTitle>
        </div>
      </CardHeader>
      <CardContent className="p-6 space-y-6 text-center">
        <div className="flex flex-col items-center space-y-3">
          <AlertTriangle className="h-16 w-16 text-yellow-500" />
          <p className="text-lg font-medium">
            You rejected the transaction in your {walletName}.
          </p>
          <p className="text-sm text-muted-foreground">
            No funds have been sent.
          </p>
        </div>

        <div className="border-t border-b border-border py-4 my-6 space-y-2 text-sm">
          <h3 className="text-xs font-semibold uppercase text-muted-foreground mb-2 text-left">Details</h3>
          <div className="flex justify-between">
            <span className="text-muted-foreground">Intended Amount:</span>
            <span className="font-medium">${amountDisplay || '0.00'}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-muted-foreground">Intended Token:</span>
            <span className="font-medium">
              {selectedToken ? `${selectedToken.name} (${selectedToken.symbol})` : 'N/A'}
            </span>
          </div>
          <div className="flex justify-between">
            <span className="text-muted-foreground">Wallet:</span>
            <span className="font-medium">
              {connectedWallet ? `${connectedWallet.providerName} (${truncatedAddress})` : 'N/A'}
            </span>
          </div>
          <div className="flex justify-between">
            <span className="text-muted-foreground">Status:</span>
            <span className="font-medium text-yellow-600">Rejected by user</span>
          </div>
        </div>

        <div className="space-y-3">
          <Button onClick={handleTryAgain} className="w-full">
            Try Payment Again
          </Button>
          <Button variant="outline" onClick={handleChooseDifferentMethod} className="w-full">
            Choose Different Payment Method
          </Button>
          <Button variant="ghost" onClick={handleCancelAndGoBack} className="w-full text-muted-foreground hover:text-foreground">
            Cancel and Go Back
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
