'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Building2, ShieldCheck, Info, ArrowLeft, Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import { loadStripe } from '@stripe/stripe-js';
import { useAuth } from '@/hooks/useAuth';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Alert, AlertDescription } from '@/components/ui/alert';

const stripePromise = process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY
  ? loadStripe(process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY)
  : null;

export default function StripeForm() {
  const router = useRouter();
  const { authFetch } = useAuth();
  const [isConnecting, setIsConnecting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);

  const handleConnectBank = async () => {
    if (!stripePromise) {
      toast.error('Stripe is not configured. Please contact support.');
      return;
    }

    setIsConnecting(true);
    try {
      const setupRes = await authFetch('/api/bank-accounts/setup-intent', {
        method: 'POST',
      });

      if (!setupRes.ok) {
        const err = await setupRes.json();
        throw new Error(err.error || 'Failed to create setup intent');
      }

      const { clientSecret } = await setupRes.json();
      const stripe = await stripePromise;

      if (!stripe) {
        throw new Error('Failed to load Stripe');
      }

      const { setupIntent, error: collectError } = await stripe.collectBankAccountForSetup({
        clientSecret,
        params: {
          payment_method_type: 'us_bank_account',
          payment_method_data: {
            billing_details: {
              name: '',
            },
          },
        },
        expand: ['payment_method'],
      });

      if (collectError) {
        throw new Error(collectError.message || 'Failed to connect bank account');
      }

      if (!setupIntent || setupIntent.status === 'requires_payment_method') {
        toast.info('Bank connection cancelled. You can try again when ready.');
        return;
      }

      if (setupIntent.status === 'requires_confirmation') {
        const { setupIntent: confirmedIntent, error: confirmError } =
          await stripe.confirmUsBankAccountSetup(clientSecret);

        if (confirmError) {
          throw new Error(confirmError.message || 'Failed to confirm bank account');
        }

        if (!confirmedIntent) {
          throw new Error('Failed to confirm bank account setup');
        }
      }

      const pm = setupIntent.payment_method;
      const bankAccount = typeof pm === 'object' && pm !== null
        ? (pm as { us_bank_account?: { bank_name?: string; last4?: string } }).us_bank_account
        : null;

      const bankName = bankAccount?.bank_name || 'Unknown Bank';
      const lastFour = bankAccount?.last4 || '0000';
      const paymentMethodId = typeof pm === 'string' ? pm : pm?.id || '';

      const addRes = await authFetch('/api/bank-accounts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          bankName,
          lastFour,
          stripePaymentMethodId: paymentMethodId,
          stripeSetupIntentId: setupIntent.id,
        }),
      });

      if (!addRes.ok) {
        const err = await addRes.json();
        throw new Error(err.error || 'Failed to save bank account');
      }

      toast.success('Bank account linked successfully!');
      setIsSuccess(true);
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : 'Failed to connect bank account';
      toast.error(message);
    } finally {
      setIsConnecting(false);
    }
  };

  const handleNavigateBack = () => {
    router.back();
  };

  if (isSuccess) {
    return (
      <div className="w-full max-w-2xl mx-auto py-8">
        <Card className="shadow-sm border-border">
          <CardHeader className="text-center pb-3">
            <CardTitle className="text-2xl font-bold">Bank Account Linked</CardTitle>
          </CardHeader>
          <CardContent className="text-center space-y-6">
            <div className="mx-auto w-16 h-16 rounded-full bg-green-500/10 flex items-center justify-center">
              <ShieldCheck className="h-8 w-8 text-green-500" />
            </div>

            <p className="text-lg font-medium">Your bank account has been connected</p>

            <div className="space-y-4 text-sm text-muted-foreground">
              <p>Your bank account is now linked and ready for ACH transfers.</p>
              <p>Verification may take 1-2 business days. You will be notified when it is fully verified.</p>
            </div>

            <Button
              variant="secondary"
              className="w-full mt-6"
              onClick={handleNavigateBack}
            >
              Return to Bank Transfers
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="w-full max-w-2xl mx-auto py-8">
      <Button
        variant="ghost"
        className="mb-6 pl-0 flex items-center gap-2 text-muted-foreground hover:text-foreground"
        onClick={handleNavigateBack}
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Bank Transfers
      </Button>

      <Card className="shadow-sm border-border">
        <CardHeader className="pb-3">
          <div className="flex items-center gap-2 mb-2">
            <div className="p-2 rounded-full bg-muted/50">
              <Building2 className="h-4 w-4 text-muted-foreground" />
            </div>
            <CardTitle className="text-lg">Link Bank Account</CardTitle>
          </div>
          <p className="text-sm text-muted-foreground">
            Securely connect your bank account through Stripe Financial Connections for ACH transfers and fiat on-ramp.
          </p>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="flex flex-col items-center py-6 space-y-4">
            <div className="h-20 w-20 rounded-full bg-primary/10 flex items-center justify-center">
              <Building2 className="h-10 w-10 text-primary" />
            </div>
            <div className="text-center space-y-2">
              <h3 className="text-lg font-semibold">Connect Your Bank</h3>
              <p className="text-sm text-muted-foreground max-w-sm">
                You&apos;ll be securely redirected to log in to your bank. RMINT never sees your banking credentials.
              </p>
            </div>
            <Button
              onClick={handleConnectBank}
              disabled={isConnecting}
              size="lg"
              className="w-64"
            >
              {isConnecting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin mr-2" />
                  Connecting...
                </>
              ) : (
                'Connect Bank Account'
              )}
            </Button>
          </div>

          <Alert variant="default" className="bg-muted/50 border-border text-sm text-muted-foreground">
            <Info className="h-5 w-5" />
            <AlertDescription>
              Stripe Financial Connections uses your bank&apos;s login for secure, instant verification.
              No routing or account numbers needed.
            </AlertDescription>
          </Alert>
        </CardContent>
      </Card>
    </div>
  );
}
