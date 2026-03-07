'use client';

import { Smartphone, Laptop, AlertCircle } from 'lucide-react';
import { toast } from 'sonner';
import { useUser, useSmartAccountClient } from '@account-kit/react';
import { useAuth } from '@/hooks/useAuth';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';

export default function SignerManagement() {
  const alchemyUser = useUser();
  const { isLoadingClient } = useSmartAccountClient({});
  const { walletAddress: address } = useAuth();

  const handleAddDevice = () => {
    toast.info('Initiating adding a new device/passkey...');
  };

  const handleConfigureRecovery = () => {
    toast.info('Opening recovery configuration options...');
  };

  const handleManageDapps = () => {
    toast.info('Opening dApp connection management...');
  };

  if (isLoadingClient) {
    return (
      <div className="w-full max-w-4xl mx-auto py-6 space-y-6">
        <Skeleton className="h-8 w-64" />
        <Skeleton className="h-40 w-full" />
        <Skeleton className="h-32 w-full" />
      </div>
    );
  }

  const truncatedAddress = address
    ? `${address.slice(0, 6)}...${address.slice(-4)}`
    : 'Not deployed';

  return (
    <div className="w-full max-w-4xl mx-auto py-6">
      <div className="space-y-6">
        <h1 className="text-2xl font-bold tracking-tight">Smart account security & signers</h1>
        
        <Card className="shadow-sm border-border">
          <CardContent className="pt-6">
            <p className="text-sm text-muted-foreground">
              Manage how you authorize transactions for your Smart Account ({truncatedAddress}).
            </p>
          </CardContent>
        </Card>

        <Card className="shadow-sm border-border">
          <CardHeader className="pb-3">
            <CardTitle className="text-xl">Primary signing method(s):</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-6">
              <div>
                <p className="font-medium mb-2">Authentication method:</p>
                <div className="flex items-center gap-2 p-3 border rounded-md">
                  <Smartphone className="h-5 w-5 text-muted-foreground" />
                  <div className="flex-1">
                    <p className="font-medium">
                      {alchemyUser?.email ? 'Email + Passkey' : 'Passkey'}
                    </p>
                    {alchemyUser?.email && (
                      <p className="text-xs text-muted-foreground">{alchemyUser.email}</p>
                    )}
                  </div>
                  <Badge className="bg-success/10 text-success border-success/20">Active</Badge>
                </div>
              </div>
              
              <div>
                <p className="text-sm text-muted-foreground mb-2">Current session device:</p>
                <div className="space-y-3">
                  <div className="flex items-center justify-between p-3 border rounded-md">
                    <div className="flex items-center gap-2">
                      <Laptop className="h-5 w-5 text-muted-foreground" />
                      <div>
                        <p>This device</p>
                        <p className="text-xs text-muted-foreground">Active session</p>
                      </div>
                    </div>
                    <Badge variant="outline" className="text-xs">Current</Badge>
                  </div>
                </div>
              </div>
              
              <div>
                <Button variant="default" className="flex gap-2" onClick={handleAddDevice}>
                  <span className="text-lg leading-none">+</span>
                  Add new device/passkey for signing
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="shadow-sm border-border">
          <CardHeader className="pb-3">
            <CardTitle className="text-xl">Account recovery options:</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground mb-4">
              Recovery methods help you regain access to your smart account if you lose your signing device.
            </p>
            <Button variant="outline" onClick={handleConfigureRecovery}>
              Configure recovery methods
            </Button>
          </CardContent>
        </Card>

        <Card className="shadow-sm border-border">
          <CardHeader className="pb-3">
            <CardTitle className="text-xl">Session & dApp connections:</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-2 mb-4 text-muted-foreground">
              <AlertCircle className="h-4 w-4" />
              <p>No active dApp sessions for this Smart Account.</p>
            </div>
            <Button variant="outline" onClick={handleManageDapps}>
              Manage connected dApps (Future V2)
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
