'use client';

import { useAtom } from 'jotai';
import { AlertCircle, RefreshCw, CreditCard } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardTitle } from '@/components/ui/card';
import {
  Table,
  TableBody,
  TableCell,
  TableRow,
} from '@/components/ui/table';
import {
  currentStepAtom,
  paymentFailureReasonAtom,
  paymentErrorCodeAtom,
  bankAccountDetailsAtom
} from '../../_atoms/flowState.atoms';
import { paymentAmountDisplayAtom } from '../../_atoms/amount.atoms';
import { selectedPaymentMethodAtom } from '../../_atoms/method.atoms';

export function BankPaymentFailedStep() {
  const [, setCurrentStep] = useAtom(currentStepAtom);
  const [amountDisplay] = useAtom(paymentAmountDisplayAtom);
  const [bankAccountDetails] = useAtom(bankAccountDetailsAtom);
  const [failureReason] = useAtom(paymentFailureReasonAtom);
  const [errorCode] = useAtom(paymentErrorCodeAtom);
  const [, setSelectedPaymentMethod] = useAtom(selectedPaymentMethodAtom);

  const handleTryAgainSameBank = () => {
    // Re-attempt with the same bank details
    setCurrentStep('ENTER_AMOUNT');
  };

  const handleChooseDifferentBank = () => {
    // Clear the current bank selection and go back to bank selection step
    setCurrentStep('ENTER_AMOUNT');
  };

  const handleSelectDifferentMethod = () => {
    // Reset payment method and go back to method selection
    setSelectedPaymentMethod(null);
    setCurrentStep('SELECT_METHOD');
  };

  const handleContactSupport = () => {
    // Placeholder for contact support logic
    console.log('Contact Support clicked. Error code:', errorCode);
    alert('Contact support functionality not yet implemented. Please reach out to our team with the error code if provided.');
  };
  
  const handleBackToDashboard = () => {
    // In a real app, this would navigate to the dashboard
    // For now, just reset to the beginning
    setCurrentStep('ENTER_AMOUNT');
  };

  // Get bank name from account details or use default
  const bankName = bankAccountDetails?.bank || 'Chase Bank';

  return (
    <Card className="w-full max-w-lg mx-auto shadow-lg">
      <div className="p-6 space-y-6">
        <div className="flex flex-col items-center gap-4 mb-2">
          <div className="h-20 w-20 rounded-full bg-red-50 flex items-center justify-center">
            <AlertCircle className="h-12 w-12 text-destructive" />
          </div>
          <CardTitle className="text-xl font-semibold text-center">Payment Authorization Failed</CardTitle>
        </div>
        
        <p className="text-base text-center text-muted-foreground">
          We were unable to authorize a payment of <span className="font-semibold">${amountDisplay || '100.00'}</span> from your <span className="font-semibold">{bankName}</span> account. Please review the error details below and take appropriate action.
        </p>

        <div className="space-y-3">
          <h3 className="text-base font-semibold">Error Details</h3>
          
          <div className="rounded-md border">
            <Table>
              <TableBody>
                <TableRow>
                  <TableCell className="font-medium text-muted-foreground">Source:</TableCell>
                  <TableCell>Stripe</TableCell>
                </TableRow>
                <TableRow>
                  <TableCell className="font-medium text-muted-foreground">Type:</TableCell>
                  <TableCell>Bank Account</TableCell>
                </TableRow>
                <TableRow>
                  <TableCell className="font-medium text-muted-foreground">Code:</TableCell>
                  <TableCell className="font-mono">{errorCode || 'payment_failed'}</TableCell>
                </TableRow>
                <TableRow>
                  <TableCell className="font-medium text-muted-foreground">Message:</TableCell>
                  <TableCell>
                    {failureReason ? failureReason.replace(/Stripe Error: /g, '') : "The bank account could not be debited."}
                  </TableCell>
                </TableRow>
              </TableBody>
            </Table>
          </div>
        </div>

        <div className="space-y-4">
          <h3 className="text-base font-semibold">Possible Actions</h3>
          
          <ul className="space-y-3">
            <li className="flex items-start gap-3">
              <div className="h-6 w-6 rounded-full bg-red-100 flex-shrink-0 flex items-center justify-center mt-0.5">
                <div className="h-2 w-2 rounded-full bg-red-500"></div>
              </div>
              <span className="text-sm">Ensure your bank account details are correct.</span>
            </li>
            <li className="flex items-start gap-3">
              <div className="h-6 w-6 rounded-full bg-red-100 flex-shrink-0 flex items-center justify-center mt-0.5">
                <div className="h-2 w-2 rounded-full bg-red-500"></div>
              </div>
              <span className="text-sm">Verify that you have sufficient permissions to debit the bank account.</span>
            </li>
            <li className="flex items-start gap-3">
              <div className="h-6 w-6 rounded-full bg-red-100 flex-shrink-0 flex items-center justify-center mt-0.5">
                <div className="h-2 w-2 rounded-full bg-red-500"></div>
              </div>
              <span className="text-sm">Try the bank account again.</span>
            </li>
            <li className="flex items-start gap-3">
              <div className="h-6 w-6 rounded-full bg-red-100 flex-shrink-0 flex items-center justify-center mt-0.5">
                <div className="h-2 w-2 rounded-full bg-red-500"></div>
              </div>
              <span className="text-sm">Select a different payment method.</span>
            </li>
          </ul>
        </div>
      </div>
      
      <div className="px-6 pb-6 space-y-3">
        <Button 
          onClick={handleContactSupport} 
          className="bg-red-600 hover:bg-red-700 text-white w-full py-3 text-base font-semibold"
          variant="destructive"
        >
          <AlertCircle className="h-4 w-4 mr-2" />
          Contact Support
        </Button>
        
        <Button 
          onClick={handleTryAgainSameBank} 
          variant="outline" 
          className="w-full border-red-200 text-red-600 hover:bg-red-50 py-3 text-base"
        >
          <RefreshCw className="h-4 w-4 mr-2" />
          Retry with {bankName}
        </Button>

        <Button 
          onClick={handleChooseDifferentBank} 
          variant="outline" 
          className="w-full py-3 text-base"
        >
          <CreditCard className="h-4 w-4 mr-2" />
          Choose Different Bank Account
        </Button>
        
        <Button 
          onClick={handleSelectDifferentMethod} 
          variant="outline" 
          className="w-full py-3 text-base"
        >
          <CreditCard className="h-4 w-4 mr-2" />
          Select Different Payment Method
        </Button>
      </div>
    </Card>
  );
}
