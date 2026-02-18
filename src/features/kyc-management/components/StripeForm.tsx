'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Building2, ShieldCheck, Info, ArrowLeft } from 'lucide-react';
import { toast } from 'sonner';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';
import { Alert, AlertDescription } from '@/components/ui/alert';

export default function StripeForm() {
  const router = useRouter();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isVerificationPending, setIsVerificationPending] = useState(false);
  const [formData, setFormData] = useState({
    accountHolderName: '',
    routingNumber: '',
    accountNumber: '',
    bankName: '',
    phoneNumber: '',
    email: '',
    authorize: false
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleCheckboxChange = (checked: boolean) => {
    setFormData(prev => ({
      ...prev,
      authorize: checked
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.authorize) {
      toast.error('You must authorize verification to continue');
      return;
    }

    setIsSubmitting(true);

    try {
      // This would be a real API call to Stripe in production
      await new Promise(resolve => setTimeout(resolve, 1500));
      
      // Show pending verification state
      setIsVerificationPending(true);
      
      // In a real implementation, you might handle the Stripe response here
      toast.success('Bank account information submitted for verification');
    } catch (error) {
      toast.error('Error submitting bank details');
      console.error(error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleNavigateBack = () => {
    router.back();
  };

  if (isVerificationPending) {
    return (
      <div className="w-full max-w-2xl mx-auto py-8">
        <Card className="shadow-sm border-border">
          <CardHeader className="text-center pb-3">
            <CardTitle className="text-2xl font-bold">Awaiting bank verification...</CardTitle>
          </CardHeader>
          <CardContent className="text-center space-y-6">
            <div className="mx-auto w-16 h-16 rounded-full bg-muted/50 flex items-center justify-center">
              <ShieldCheck className="h-8 w-8 text-muted-foreground" />
            </div>
            
            <p className="text-lg font-medium">Please check your email for next steps</p>
            
            <div className="space-y-4 text-sm text-muted-foreground">
              <p>Stripe will notify you when your account is ready for investment transfers.</p>
              <p>This typically takes 1-2 business days but may require micro-deposit verification.</p>
            </div>
            
            <Alert variant="default" className="bg-muted/50 border-border text-sm text-muted-foreground">
              <Info className="h-5 w-5" />
              <AlertDescription>
                You'll be notified when your account is ready for investment transfers.
              </AlertDescription>
            </Alert>
            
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
          <div className="flex items-center gap-2">
            <Building2 className="h-6 w-6" />
            <CardTitle className="text-2xl font-bold">Link Bank Account</CardTitle>
          </div>
        </CardHeader>
        
        <CardContent>
          <div className="mb-6">
            <p className="text-sm text-muted-foreground">
              Add your bank account to securely enable ACH transfers and fiat on-ramp.
              Required to deposit or withdraw investment funds.
            </p>
            
            <Alert variant="default" className="mt-4 bg-accent/10 border-accent/20 text-sm">
              <ShieldCheck className="h-5 w-5 text-accent" />
              <AlertDescription className="text-foreground">
                Bank info is protected via Stripe and regulated on-ramp partners.
              </AlertDescription>
            </Alert>
          </div>
          
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-4">
              <div className="grid w-full items-center gap-2">
                <Label htmlFor="accountHolderName">Account Holder Name</Label>
                <Input 
                  id="accountHolderName" 
                  name="accountHolderName"
                  placeholder="Full name as on bank account" 
                  value={formData.accountHolderName}
                  onChange={handleChange}
                  required
                />
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div className="grid w-full items-center gap-2">
                  <Label htmlFor="routingNumber">Routing Number</Label>
                  <Input 
                    id="routingNumber" 
                    name="routingNumber"
                    placeholder="e.g. 123456789" 
                    value={formData.routingNumber}
                    onChange={handleChange}
                    required
                  />
                </div>
                
                <div className="grid w-full items-center gap-2">
                  <Label htmlFor="accountNumber">Account Number</Label>
                  <Input 
                    id="accountNumber" 
                    name="accountNumber"
                    placeholder="Bank Account Number" 
                    value={formData.accountNumber}
                    onChange={handleChange}
                    required
                  />
                </div>
              </div>
              
              <div className="grid w-full items-center gap-2">
                <Label htmlFor="bankName">Bank Name</Label>
                <Input 
                  id="bankName" 
                  name="bankName"
                  placeholder="e.g. Chase, Wells Fargo" 
                  value={formData.bankName}
                  onChange={handleChange}
                  required
                />
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div className="grid w-full items-center gap-2">
                  <Label htmlFor="phoneNumber">Phone Number</Label>
                  <Input 
                    id="phoneNumber" 
                    name="phoneNumber"
                    placeholder="e.g. (555) 123-4567" 
                    value={formData.phoneNumber}
                    onChange={handleChange}
                    required
                  />
                </div>
                
                <div className="grid w-full items-center gap-2">
                  <Label htmlFor="email">Email</Label>
                  <Input 
                    id="email" 
                    name="email"
                    placeholder="Enter your email" 
                    type="email"
                    value={formData.email}
                    onChange={handleChange}
                    required
                  />
                </div>
              </div>
            </div>
            
            <div className="mt-4">
              <div className="flex items-start space-x-2 pt-2">
                <Checkbox 
                  id="authorize" 
                  checked={formData.authorize}
                  onCheckedChange={handleCheckboxChange}
                />
                <div className="grid gap-1.5">
                  <Label htmlFor="authorize" className="text-sm font-normal leading-relaxed">
                    I authorize verification of my bank account via Stripe and agree to enable investment-related transfers.
                  </Label>
                </div>
              </div>
            </div>
            
            <div className="text-xs text-muted-foreground">
              <p>This email will be used by Stripe for instant bank account verification.</p>
            </div>
            
            <Button 
              type="submit" 
              className="w-full mt-4"
              disabled={isSubmitting}
            >
              {isSubmitting ? 'Submitting...' : 'Link Bank Account'}
            </Button>
            
            <div className="text-xs text-muted-foreground pt-4">
              <p className="flex items-center gap-1">
                <Info className="h-3 w-3" />
                After submission, Stripe will validate your account. You may be prompted to complete micro-deposit or instant verification.
              </p>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
