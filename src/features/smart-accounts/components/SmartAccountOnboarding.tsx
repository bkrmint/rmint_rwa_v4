'use client';

import { useState } from 'react';
import { Check, ExternalLink } from 'lucide-react';
import { toast } from 'sonner';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';

export default function SmartAccountOnboarding() {
  const [creationStatus, setCreationStatus] = useState<'idle' | 'creating' | 'created'>('idle');
  
  const handleCreateAccount = () => {
    setCreationStatus('creating');
    toast.success('Smart account creation initiated');
    
    // Simulate account creation process
    setTimeout(() => {
      setCreationStatus('created');
      toast.success('Smart account created successfully');
    }, 2000);
  };
  
  const handleLearnMore = () => {
    // In a real implementation, this would open a new tab with more information
    toast.info('Navigate to learn more about Smart Accounts');
  };

  return (
    <div className="w-full max-w-4xl mx-auto py-6">
      <div className="space-y-6">
        <h1 className="text-2xl font-bold tracking-tight">Set up your RMINT smart account</h1>
        
        <Card className="shadow-sm border-border">
          <CardContent className="pt-6">
            <p className="text-sm text-muted-foreground">
              To receive your equity, claim earnings, and use platform features, you need an RMINT Smart Account. 
              This is your secure on-chain wallet, powered by Alchemy Account Kit.
            </p>
          </CardContent>
        </Card>

        {/* What is a Smart Account Section */}
        <Card className="shadow-sm border-border">
          <CardHeader className="pb-3">
            <CardTitle className="text-xl">What is an RMINT smart account?</CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="space-y-4">
              <li className="flex items-start gap-2">
                <Check className="h-5 w-5 text-primary flex-shrink-0 mt-0.5" />
                <span>A secure digital wallet on the Ethereum network (Sepolia testnet).</span>
              </li>
              <li className="flex items-start gap-2">
                <Check className="h-5 w-5 text-primary flex-shrink-0 mt-0.5" />
                <span>Allows you to truly own your tokenized restaurant equity.</span>
              </li>
              <li className="flex items-start gap-2">
                <Check className="h-5 w-5 text-primary flex-shrink-0 mt-0.5" />
                <span>Enables "gasless" transactions for most platform actions.</span>
              </li>
              <li className="flex items-start gap-2">
                <Check className="h-5 w-5 text-primary flex-shrink-0 mt-0.5" />
                <span>Easy to use, often with just your device (e.g., fingerprint/PIN).</span>
              </li>
            </ul>
            
            <div className="mt-4">
              <Button 
                variant="link" 
                className="flex items-center gap-1 p-0 h-auto text-primary"
                onClick={handleLearnMore}
              >
                Learn more about smart accounts & ERC-4337
                <ExternalLink className="h-4 w-4" />
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Setup Process Section */}
        <Card className="shadow-sm border-border">
          <CardHeader className="pb-3">
            <CardTitle className="text-xl">Setup process:</CardTitle>
          </CardHeader>
          <CardContent>
            <ol className="space-y-4 list-none pl-0">
              <li className="flex items-start gap-3">
                <div className="flex-shrink-0 bg-primary text-primary-foreground rounded-full w-6 h-6 flex items-center justify-center">
                  1
                </div>
                <span>Click "Create my smart account" below.</span>
              </li>
              <li className="flex items-start gap-3">
                <div className="flex-shrink-0 bg-primary text-primary-foreground rounded-full w-6 h-6 flex items-center justify-center">
                  2
                </div>
                <span>
                  You may be prompted by your device to set up or use a Passkey 
                  (or another secure sign-in method we've configured).
                </span>
              </li>
              <li className="flex items-start gap-3">
                <div className="flex-shrink-0 bg-primary text-primary-foreground rounded-full w-6 h-6 flex items-center justify-center">
                  3
                </div>
                <span>RMINT will securely deploy your Smart Account on your behalf.</span>
              </li>
            </ol>
          </CardContent>
        </Card>

        {/* Your Responsibility Section */}
        <Card className="shadow-sm border-border">
          <CardHeader className="pb-3">
            <CardTitle className="text-xl">Your responsibility:</CardTitle>
          </CardHeader>
          <CardContent>
            <p>Keep your RMINT platform login and your device/Passkey secure.</p>
          </CardContent>
        </Card>

        {/* Creation Button and Status Section */}
        <div className="flex flex-col items-center justify-center pt-4">
          <Button 
            variant="default"
            size="lg"
            onClick={handleCreateAccount}
            disabled={creationStatus !== 'idle'}
            className="w-full max-w-md"
          >
            {creationStatus === 'creating' ? 'Creating...' : 'Create my RMINT smart account'}
          </Button>
        </div>

        {/* Status Section */}
        <Card className="shadow-sm border-border">
          <CardHeader className="pb-3">
            <CardTitle className="text-xl">Status:</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-2">
              <Badge 
                variant={creationStatus === 'idle' ? 'secondary' : creationStatus === 'creating' ? 'outline' : 'default'} 
                className={
                  creationStatus === 'created' 
                    ? 'bg-success/10 text-success border-success/20' 
                    : creationStatus === 'creating'
                    ? 'bg-warning/10 text-warning border-warning/20'
                    : ''
                }
              >
                {creationStatus === 'idle' ? 'Idle' : creationStatus === 'creating' ? 'Creating...' : 'Created'}
              </Badge>
              <span className="text-sm text-muted-foreground">
                {creationStatus === 'idle' && '(This area updates during the creation process)'}
                {creationStatus === 'creating' && '(Creating your smart account...)'}
                {creationStatus === 'created' && '(Smart account successfully created!)'}
              </span>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
