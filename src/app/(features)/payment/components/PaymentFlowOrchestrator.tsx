'use client';

import { useAtom } from 'jotai';
import { currentStepAtom, isPaymentLoadingAtom } from '@/app/(features)/payment/_atoms/flowState.atoms';

// Import components
import { PaymentForm } from './PaymentForm';
import { BankDetailsStep } from './steps/BankDetailsStep';
import { BankAuthorizationReviewStep } from './steps/BankAuthorizationReviewStep';
import { PaymentOutcomeStep } from './steps/PaymentOutcomeStep';
import { CryptoReviewPaymentStep } from './steps/CryptoReviewPaymentStep';
import { CryptoPaymentRejectedStep } from './steps/CryptoPaymentRejectedStep';
import { CryptoPaymentFailedStep } from './steps/CryptoPaymentFailedStep';
import { BankPaymentFailedStep } from './steps/BankPaymentFailedStep';
import { BankPaymentSuccessStep } from './steps/BankPaymentSuccessStep';

// Loader component for loading states
import { Loader } from '@/components/ui/loader';

export function PaymentFlowOrchestrator() {
  const [currentStep] = useAtom(currentStepAtom);
  const [isLoading] = useAtom(isPaymentLoadingAtom);

  const renderCurrentStep = () => {
    switch (currentStep) {
      case 'ENTER_AMOUNT': 
        return <PaymentForm />;
      case 'BANK_DETAILS':
        return <BankDetailsStep />;
      case 'BANK_AUTHORIZATION_REVIEW': 
        return <BankAuthorizationReviewStep />;
      case 'CRYPTO_REVIEW_PAYMENT': 
        return <CryptoReviewPaymentStep />;
      case 'CRYPTO_PAYMENT_REJECTED': 
        return <CryptoPaymentRejectedStep />;
      case 'CRYPTO_PAYMENT_FAILED': 
        return <CryptoPaymentFailedStep />;
      case 'BANK_PAYMENT_FAILED': 
        return <BankPaymentFailedStep />;
      case 'BANK_PAYMENT_SUCCESS': 
        return <BankPaymentSuccessStep />;
      case 'PAYMENT_OUTCOME': 
        return <PaymentOutcomeStep />;
      default:
        return <div className="text-destructive p-6">Unknown payment step: {currentStep}</div>;
    }
  };

  return (
    <div className="mx-auto p-6 space-y-6">
      {isLoading && (
        <div className="fixed inset-0 bg-background/80 backdrop-blur-sm flex items-center justify-center z-50">
          <Loader className="h-12 w-12" />
        </div>
      )}
      <div>
        {renderCurrentStep()}
      </div>
    </div>
  );
}
