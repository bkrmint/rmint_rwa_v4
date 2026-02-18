'use client';

import { useAtom } from 'jotai';
import { FormEvent, useState, useEffect } from 'react';
import { Building, Bitcoin, CircleDollarSign, Plus, Wallet, Loader2, XCircle, CheckCircle2 } from 'lucide-react';
import { currentStepAtom, paymentErrorAtom as globalPaymentErrorAtom } from '../_atoms/flowState.atoms'; 
import { paymentAmountAtom, paymentAmountDisplayAtom, amountErrorAtom } from '../_atoms/amount.atoms';
import {
  selectedPaymentMethodAtom,
  savedBankAccountsAtom,
  selectedBankAccountIdAtom,
  PaymentMethodType,
  BankAccount 
} from '../_atoms/method.atoms';
import {
  availableWalletProvidersAtom,
  selectedWalletProviderIdAtom,
  connectedWalletAtom, 
  isWalletConnectingAtom,
  walletTokensAtom,
  selectedCryptoTokenIdAtom,
  CryptoTokenId
} from '../_atoms/crypto.atoms';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { cn } from '@/lib/utils';
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { AlertTriangle } from 'lucide-react';

export function PaymentForm() {
  const [currentStep, setCurrentStep] = useAtom(currentStepAtom);
  const [paymentAmount, setPaymentAmount] = useAtom(paymentAmountAtom);
  const [amountDisplay, setAmountDisplay] = useAtom(paymentAmountDisplayAtom);
  const [amountErr, setAmountError] = useAtom(amountErrorAtom); 

  const [selectedMethod, setSelectedMethod] = useAtom(selectedPaymentMethodAtom);
  const [savedBankAccounts] = useAtom(savedBankAccountsAtom);
  const [selectedBankAccountId, setSelectedBankAccountId] = useAtom(selectedBankAccountIdAtom);

  const [availableWalletProviders] = useAtom(availableWalletProvidersAtom);
  const [selectedWalletProviderId, setSelectedWalletProviderId] = useAtom(selectedWalletProviderIdAtom);
  const [connectedWallet, setConnectedWallet] = useAtom(connectedWalletAtom);
  const [isConnecting, setIsConnecting] = useAtom(isWalletConnectingAtom);

  const [walletTokens] = useAtom(walletTokensAtom);
  const [selectedTokenId, setSelectedTokenId] = useAtom(selectedCryptoTokenIdAtom);

  const [globalError, setGlobalError] = useAtom(globalPaymentErrorAtom); 
  const [localError, setLocalError] = useState<string | null>(null);

  const handleAmountChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const displayVal = e.target.value;
    setAmountDisplay(displayVal);
    setGlobalError(null); 
    setLocalError(null); 

    if (displayVal === '' || parseFloat(displayVal) < 0) {
      setPaymentAmount(null);
      setAmountError('Please enter a valid positive amount.');
      return;
    }

    const numValue = parseFloat(displayVal);
    if (!isNaN(numValue) && numValue > 0) {
      setPaymentAmount(numValue);
      setAmountError(null);
    } else if (displayVal !== '') { 
      setPaymentAmount(null);
      setAmountError('Invalid number format.');
    }
  };

  const handleWalletProviderSelect = async (providerId: string) => {
    if (isConnecting) return;
    setSelectedWalletProviderId(providerId);
    setLocalError(null);
    setConnectedWallet(null); // Clear previous connection
    setIsConnecting(true);

    const provider = availableWalletProviders.find(p => p.id === providerId);
    if (!provider) {
      setLocalError('Selected wallet provider not found.');
      setIsConnecting(false);
      return;
    }

    // Simulate connection
    await new Promise(resolve => setTimeout(resolve, 1500));

    // Simulate success/failure (e.g. user cancels in Metamask extension)
    const connectionSuccess = Math.random() > 0.1; // 90% success

    if (connectionSuccess) {
      setConnectedWallet({
        providerId: provider.id,
        providerName: provider.name,
        IconComponent: provider.IconComponent, // Store icon for display
        // Generate a more realistic mock address format
        address: `0x${Array(40).fill(0).map(() => Math.floor(Math.random() * 16).toString(16)).join('')}`,
      });
    } else {
      setLocalError(`Failed to connect to ${provider.name}. Please try again.`);
      setSelectedWalletProviderId(null); // Clear selection on failure
    }
    setIsConnecting(false);
  };

  const handleDisconnectWallet = async () => {
    setConnectedWallet(null);
    setSelectedWalletProviderId(null);
    setSelectedTokenId(null); 
    // Potentially call a disconnect function from a wallet library if needed
    console.log('Wallet disconnected');
  };

  const handleAddNewWallet = () => {
    console.log('Add new wallet button clicked. Implement connection logic here.');
    // TODO: Implement logic to add/connect a new wallet provider
    // This might involve opening a modal, navigating to a new step, etc.
    // For now, it's a placeholder.
    if (isConnecting) return;
    setLocalError("Feature 'Add New Wallet' is not yet implemented.");
    // Example: setCurrentStep('ADD_NEW_WALLET_PROVIDER_STEP');
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    setGlobalError(null); 
    setLocalError(null);

    if (!paymentAmount || paymentAmount <= 0) {
      setAmountError('Please enter a valid amount.');
      return;
    }
    setAmountError(null);

    if (!selectedMethod) {
      setLocalError('Please select a payment method.');
      return;
    }

    switch (selectedMethod) {
      case 'bank':
        if (!selectedBankAccountId) {
          setLocalError('Please select a bank account to proceed.');
          return;
        }
        setCurrentStep('BANK_AUTHORIZATION_REVIEW');
        break;
      case 'crypto':
        if (!connectedWallet) { 
          setLocalError('Please connect a wallet to proceed.');
          return;
        }
        if (!selectedTokenId) { 
          setLocalError('Please select a token to pay with.');
          return;
        }
        setCurrentStep('CRYPTO_REVIEW_PAYMENT'); 
        break;
      case 'stablecoin': 
        setCurrentStep('SELECT_TOKEN');
        break;
      default:
        setLocalError('Invalid payment method selected.');
    }
  };

  useEffect(() => {
    if (selectedMethod !== 'bank') {
      setSelectedBankAccountId(null);
    }
    if (selectedMethod !== 'crypto') {
      setSelectedWalletProviderId(null);
      setConnectedWallet(null); 
      setIsConnecting(false);
      setSelectedTokenId(null);
    }
  }, [selectedMethod, setSelectedBankAccountId, setSelectedWalletProviderId, setConnectedWallet, setIsConnecting, setSelectedTokenId]);

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Amount Input Section - unchanged */}
      <Card className="mb-6">  
        <CardHeader className="pb-3">
          <CardTitle className="text-xl font-semibold">Payment Amount</CardTitle>
        </CardHeader>
        <CardContent>
          <Label htmlFor="amount">Amount (USD)</Label>
          <Input
            id="amount"
            type="number"
            placeholder="e.g., 50.00"
            value={amountDisplay}
            onChange={handleAmountChange}
            className={cn(amountErr ? 'border-destructive' : '')}
            step="0.01"
          />
          {amountErr && <p className="text-sm text-destructive mt-1.5">{amountErr}</p>}
        </CardContent>
      </Card>

      {/* Payment Method Selection */}
      <Card className="mb-6">
        <CardHeader className="pb-3">
          <CardTitle className="text-xl font-semibold">Select Payment Method</CardTitle>
        </CardHeader>
        <CardContent>
          {localError && (
            <Alert variant="destructive" className="mb-4">
              <AlertTriangle className="h-4 w-4" />
              <AlertTitle>Error</AlertTitle>
              <AlertDescription>{localError}</AlertDescription>
            </Alert>
          )}
          <RadioGroup
            value={selectedMethod || ''}
            onValueChange={(value) => {
              setSelectedMethod(value as PaymentMethodType | null);
              setLocalError(null); 
              setGlobalError(null);
            }}
            className="space-y-3"
          >
            {/* Bank Option - unchanged */}
            <Card
              className={cn(
                "overflow-hidden",
                selectedMethod === 'bank' ? "border-primary ring-2 ring-primary" : "border-border hover:border-primary/70"
              )}
            >
              <Label htmlFor="bank-radio" className="flex items-center p-3 cursor-pointer">
                <RadioGroupItem value="bank" id="bank-radio" className="mr-4" />
                <Building className="h-5 w-5 mr-2 text-primary" />
                <span className="font-medium text-base">Bank Account</span>
              </Label>
              {selectedMethod === 'bank' && (
                <CardContent className="border-t border-border px-4 py-3 bg-muted/20">
                  <p className="text-sm mb-3 text-muted-foreground">Select Bank Account</p>
                  <RadioGroup
                    value={selectedBankAccountId || ''}
                    onValueChange={setSelectedBankAccountId}
                    className="space-y-2"
                  >
                    {savedBankAccounts.map((account: BankAccount) => (
                      <Card
                        key={account.id}
                        className={cn(
                          "py-1",
                          selectedBankAccountId === account.id ? "border-primary ring-2 ring-primary" : "border-border hover:border-primary/70 bg-background"
                        )}
                      >
                        <Label htmlFor={`bank-account-${account.id}`} className="flex items-center p-3 cursor-pointer">
                          <RadioGroupItem value={account.id} id={`bank-account-${account.id}`} className="mr-3" />
                          <div className="flex-1 select-none">
                            <p className="font-medium">{account.bankName}</p>
                            <p className="text-sm text-muted-foreground">******{account.accountLast4} • {account.accountType}</p>
                          </div>
                        </Label>
                      </Card>
                    ))}
                    <Button variant="outline" size="sm" className="w-full mt-3 flex items-center text-primary hover:text-primary/90">
                      <Plus className="h-4 w-4 mr-2" />
                      <span>Add another bank account</span>
                    </Button>
                  </RadioGroup>
                </CardContent>
              )}
            </Card>

            {/* Crypto Option - MODIFIED */}
            <Card
              className={cn(
                "overflow-hidden",
                selectedMethod === 'crypto' ? "border-primary ring-2 ring-primary" : "border-border hover:border-primary/70"
              )}
            >
              <Label htmlFor="crypto-radio" className="flex items-center p-3 cursor-pointer">
                <RadioGroupItem value="crypto" id="crypto-radio" className="mr-4" />
                <Bitcoin className="h-5 w-5 mr-2 text-primary" />
                <span className="font-medium text-base">Cryptocurrency</span>
              </Label>
              {selectedMethod === 'crypto' && (
                <CardContent className="border-t border-border px-4 py-3 bg-muted/20 space-y-4">
                  {!connectedWallet && (
                    <>
                      <p className="text-sm text-muted-foreground">
                        {isConnecting ? 'Connecting to wallet...' : 'Select Wallet Provider'}
                      </p>
                      <RadioGroup
                        value={selectedWalletProviderId || ''}
                        onValueChange={handleWalletProviderSelect} // Changed to new handler
                        className="space-y-2"
                      >
                        {availableWalletProviders.map((provider) => {
                          const IconComponent = provider.IconComponent || Wallet;
                          return (
                            <Card
                              key={provider.id}
                              className={cn(
                                "py-1",
                                selectedWalletProviderId === provider.id ? "border-primary ring-2 ring-primary" : "border-border hover:border-primary/70 bg-background",
                                isConnecting ? 'opacity-50 cursor-not-allowed' : ''
                              )}
                              onClick={() => !isConnecting && handleWalletProviderSelect(provider.id)} // Allow click on card too
                            >
                              <Label htmlFor={`wallet-provider-${provider.id}`} className={cn("flex items-center p-3", isConnecting ? 'cursor-not-allowed' : 'cursor-pointer')}>
                                <RadioGroupItem 
                                  value={provider.id} 
                                  id={`wallet-provider-${provider.id}`} 
                                  className="mr-3" 
                                  disabled={isConnecting} 
                                />
                                <IconComponent className="h-5 w-5 mr-2 text-muted-foreground" /> 
                                <span className="flex-1 select-none font-medium">{provider.name}</span>
                                {isConnecting && selectedWalletProviderId === provider.id && (
                                  <Loader2 className="h-5 w-5 animate-spin ml-auto text-primary" />
                                )}
                              </Label>
                            </Card>
                          );
                        })}
                      </RadioGroup>
                      {/* Add New Wallet Button */}
                      <Button
                        variant="outline"
                        className="w-full mt-3"
                        onClick={handleAddNewWallet}
                        disabled={isConnecting} // Disable if a connection is already in progress or not implemented
                      >
                        <Plus className="mr-2 h-4 w-4" />
                        Add New Wallet
                      </Button>
                    </>
                  )}
                  {isConnecting && !connectedWallet && (
                    <div className="flex items-center justify-center p-4">
                      <Loader2 className="h-8 w-8 animate-spin text-primary" />
                      <span className="ml-2 text-muted-foreground">Attempting to connect...</span>
                    </div>
                  )}
                  {connectedWallet && (
                    <div className="space-y-3">
                      <div className="flex items-center justify-between p-3 bg-green-50 border border-green-200 rounded-md">
                        <div className="flex items-center">
                          {connectedWallet.IconComponent ? 
                            <connectedWallet.IconComponent className="h-6 w-6 mr-2 text-green-600" /> :
                            <Wallet className="h-6 w-6 mr-2 text-green-600" />
                          }
                          <div>
                            <p className="text-sm font-semibold text-green-700">Connected to {connectedWallet.providerName}</p>
                            <p className="text-xs text-green-600 font-mono break-all">{connectedWallet.address}</p>
                          </div>
                        </div>
                        <Button variant="ghost" size="icon" onClick={handleDisconnectWallet} className="text-red-500 hover:text-red-700 hover:bg-red-100 h-7 w-7">
                          <XCircle className="h-5 w-5" />
                        </Button>
                      </div>
                      {/* Token Selection Section */}
                      {walletTokens.length > 0 ? (
                        <div className="pt-3">
                          <p className="text-sm mb-2 text-muted-foreground">Select Token to Pay With</p>
                          <RadioGroup
                            value={selectedTokenId || ''}
                            onValueChange={(value) => setSelectedTokenId(value as CryptoTokenId | null)}
                            className="space-y-2"
                          >
                            {walletTokens.map((token) => (
                              <Card
                                key={token.id}
                                className={cn(
                                  "py-1",
                                  selectedTokenId === token.id ? "border-primary ring-2 ring-primary" : "border-border hover:border-primary/70 bg-background"
                                )}
                                onClick={() => setSelectedTokenId(token.id as CryptoTokenId)}
                              >
                                <Label htmlFor={`token-${token.id}`} className="flex items-center p-3 cursor-pointer">
                                  <RadioGroupItem value={token.id} id={`token-${token.id}`} className="mr-3" />
                                  {token.IconComponent && <token.IconComponent className="h-5 w-5 mr-2 text-muted-foreground" />}
                                  <div className="flex-1 select-none">
                                    <span className="font-medium text-sm">{token.name} ({token.symbol})</span>
                                    <p className="text-xs text-muted-foreground">
                                      Balance: {token.balance.toLocaleString()} {token.symbol}
                                    </p>
                                  </div>
                                  {selectedTokenId === token.id && <CheckCircle2 className="h-5 w-5 text-primary ml-2" />}
                                </Label>
                              </Card>
                            ))}
                          </RadioGroup>
                        </div>
                      ) : (
                        <p className="text-sm text-center text-muted-foreground pt-3">
                          No eligible tokens found in this wallet for payment.
                        </p>
                      )}
                    </div>
                  )}
                </CardContent>
              )}
            </Card>

            {/* Stablecoin Option - unchanged */}
            <Card
              className={cn(
                "overflow-hidden py-1",
                selectedMethod === 'stablecoin' ? "border-primary ring-2 ring-primary" : "border-border hover:border-primary/70"
              )}
            >
              <Label htmlFor="stablecoin-radio" className="flex items-center p-3 cursor-pointer">
                <RadioGroupItem value="stablecoin" id="stablecoin-radio" className="mr-4" />
                <CircleDollarSign className="h-5 w-5 mr-2 text-primary" />
                <span className="font-medium text-base select-none">Stablecoin</span>
              </Label>
            </Card>

          </RadioGroup>
        </CardContent>
      </Card>

      {/* Global Error and Submit Button - unchanged */}
      {globalError && (
        <Alert variant="destructive">
          <AlertTriangle className="h-4 w-4" />
          <AlertTitle>Error</AlertTitle>
          <AlertDescription>{globalError}</AlertDescription>
        </Alert>
      )}

      <Button 
        type="submit" 
        className="w-full py-3 text-base font-semibold mt-4"
        disabled={currentStep !== 'ENTER_AMOUNT' || !!amountErr || !paymentAmount || paymentAmount <=0 ||
          (selectedMethod === 'crypto' && (!connectedWallet || !selectedTokenId))
        }
      >
        Continue
      </Button>
    </form>
  );
}
