'use client';

import { useAtom } from 'jotai';
import { currentStepAtom, paymentErrorAtom } from '@/app/(features)/payment/_atoms/flowState.atoms';
import { selectedPaymentMethodAtom, PaymentMethodType } from '@/app/(features)/payment/_atoms/method.atoms';
// No need to import paymentAmountAtom as we're not using it currently
import { Button } from '@/components/ui/button';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Label } from '@/components/ui/label';
import { Building, Bitcoin, CircleDollarSign, Plus } from 'lucide-react';
import { FormEvent, useState } from 'react';

// Mock data for bank accounts
type BankAccount = {
  id: string;
  bankName: string;
  accountLast4: string;
  accountType: string;
};

const savedBankAccounts: BankAccount[] = [
  {
    id: 'chase',
    bankName: 'Chase Bank',
    accountLast4: '7892',
    accountType: 'Checking'
  },
  {
    id: 'bofa',
    bankName: 'Bank of America',
    accountLast4: '1241',
    accountType: 'Savings'
  }
];

export function SelectPaymentMethodStep() {
  // If we need the payment amount later, we can import and use paymentAmountAtom
  const [selectedMethod, setSelectedMethod] = useAtom(selectedPaymentMethodAtom);
  const [, setCurrentStep] = useAtom(currentStepAtom);
  const [, setGlobalError] = useAtom(paymentErrorAtom);
  const [selectedBankAccount, setSelectedBankAccount] = useState<string | null>(null);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    setGlobalError(null);

    if (!selectedMethod) {
      setGlobalError('Please select a payment method.');
      return;
    }

    if (selectedMethod === 'bank' && !selectedBankAccount) {
      setGlobalError('Please select a bank account.');
      return;
    }

    // Navigate to the next step based on selection
    switch (selectedMethod) {
      case 'bank':
        setCurrentStep('BANK_DETAILS');
        break;
      case 'crypto':
        setCurrentStep('WALLET_CONNECT');
        break;
      case 'stablecoin':
        setCurrentStep('SELECT_TOKEN');
        break;
      default:
        setGlobalError('Invalid payment method selected.');
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-medium mb-1">Select Payment Method</h2>
      </div>
      <form onSubmit={handleSubmit} className="space-y-6">
        <RadioGroup
          value={selectedMethod ?? undefined}
          onValueChange={(value) => {
            setSelectedMethod(value as PaymentMethodType);
            // Reset selected bank account when switching payment methods
            if (value !== 'bank') {
              setSelectedBankAccount(null);
            }
          }}
          className="space-y-3"
        >
          {/* Bank Account Option */}
          <div className="rounded-lg border-2 overflow-hidden">
            <div className="flex items-center p-4">
              <RadioGroupItem value="bank" id="bank" className="mr-4" />
              <Building className="h-5 w-5 mr-2 text-orange-500" />
              <Label htmlFor="bank" className="font-medium cursor-pointer">Bank Account</Label>
            </div>
            
            {/* Nested Bank Account Selection - Only show when Bank is selected */}
            {selectedMethod === 'bank' && (
              <div className="border-t px-4 py-3">
                <p className="text-sm mb-2">Select Bank Account</p>
                <div className="space-y-2">
                  {savedBankAccounts.map((account) => (
                    <div 
                      key={account.id}
                      onClick={() => setSelectedBankAccount(account.id)}
                      className={`rounded-md p-3 cursor-pointer ${selectedBankAccount === account.id ? 'bg-orange-50 border border-orange-300' : 'bg-gray-50'}`}
                    >
                      <div className="flex items-center">
                        <div className="h-4 w-4 rounded-full border mr-3 flex-shrink-0 
                        ${selectedBankAccount === account.id ? 'bg-orange-500 border-orange-500' : 'border-gray-300'}">  
                          {selectedBankAccount === account.id && (
                            <div className="h-2 w-2 rounded-full bg-white m-auto"></div>
                          )}
                        </div>
                        <div>
                          <p className="font-medium">{account.bankName}</p>
                          <p className="text-sm text-gray-500">******{account.accountLast4} • {account.accountType}</p>
                        </div>
                      </div>
                    </div>
                  ))}
                  <div className="p-3 cursor-pointer text-blue-600 hover:text-blue-800 flex items-center">
                    <Plus className="h-4 w-4 mr-2" />
                    <span>Add another bank account</span>
                  </div>
                </div>
              </div>
            )}
          </div>
          
          {/* Cryptocurrency Option */}
          <div className="rounded-lg border-2 p-4 flex items-center">
            <RadioGroupItem value="crypto" id="crypto" className="mr-4" />
            <Bitcoin className="h-5 w-5 mr-2 text-orange-500" />
            <Label htmlFor="crypto" className="font-medium cursor-pointer">Cryptocurrency</Label>
          </div>
          
          {/* Stablecoin Option */}
          <div className="rounded-lg border-2 p-4 flex items-center">
            <RadioGroupItem value="stablecoin" id="stablecoin" className="mr-4" />
            <CircleDollarSign className="h-5 w-5 mr-2 text-orange-500" />
            <Label htmlFor="stablecoin" className="font-medium cursor-pointer">Stablecoin</Label>
          </div>
        </RadioGroup>

        <Button 
          type="submit" 
          className="w-full py-6 rounded-lg bg-orange-400 hover:bg-orange-500 text-white font-medium text-base"
          disabled={!selectedMethod || (selectedMethod === 'bank' && !selectedBankAccount)}
        >
          Continue
        </Button>
      </form>
    </div>
  );
}
