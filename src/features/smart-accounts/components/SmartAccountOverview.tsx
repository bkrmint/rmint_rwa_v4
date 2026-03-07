'use client';

import { useState } from 'react';
import { Check, Copy, ExternalLink, Eye } from 'lucide-react';
import { toast } from 'sonner';
import { useAccount, useUser } from '@account-kit/react';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';

const EXPLORER_URL = 'https://sepolia.etherscan.io';

const features = [
  'Gas sponsorship by RMINT for platform actions.',
  'Seedless experience (managed via your chosen signers).',
];

function truncateAddress(address: string) {
  if (address.length <= 16) return address;
  return `${address.slice(0, 8)}...${address.slice(-6)}`;
}

export default function SmartAccountOverview() {
  const [copied, setCopied] = useState(false);
  const { address, isLoadingAccount } = useAccount({ type: 'ModularAccountV2' });
  const user = useUser();

  const fullAddress = address ?? '';

  const handleCopyAddress = () => {
    if (!fullAddress) return;
    navigator.clipboard.writeText(fullAddress);
    setCopied(true);
    toast.success('Address copied to clipboard');
    setTimeout(() => setCopied(false), 2000);
  };

  const handleViewAddress = () => {
    if (!fullAddress) return;
    window.open(`${EXPLORER_URL}/address/${fullAddress}`, '_blank');
  };

  const handleViewAllAssets = () => {
    if (!fullAddress) return;
    window.open(`${EXPLORER_URL}/address/${fullAddress}#tokentxns`, '_blank');
  };

  if (isLoadingAccount) {
    return (
      <div className="w-full max-w-4xl mx-auto py-6">
        <p className="text-muted-foreground">Loading smart account...</p>
      </div>
    );
  }

  return (
    <div className="w-full max-w-4xl mx-auto py-6">
      <div className="space-y-6">
        <h1 className="text-2xl font-bold tracking-tight">My RMINT smart account</h1>
        
        <Card className="shadow-sm border-border">
          <CardContent className="pt-6">
            <p className="text-sm text-muted-foreground">
              Your secure on-chain account for RMINT investments and earnings, powered by Alchemy Account Kit.
            </p>
          </CardContent>
        </Card>

        <Card className="shadow-sm border-border">
          <CardHeader className="pb-3">
            <CardTitle className="text-xl">Smart account details:</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div>
                <p className="text-sm text-muted-foreground">Address:</p>
                <div className="flex items-center gap-2 mt-1">
                  <p className="font-medium font-mono">
                    {fullAddress ? truncateAddress(fullAddress) : 'Not connected'}
                  </p>
                  {fullAddress && (
                    <>
                      <Button 
                        variant="ghost" 
                        size="sm" 
                        onClick={handleCopyAddress}
                        className="h-8 w-8 p-0"
                      >
                        {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
                      </Button>
                      <Button 
                        variant="ghost" 
                        size="sm" 
                        onClick={handleViewAddress}
                        className="h-8 w-8 p-0"
                      >
                        <Eye className="h-4 w-4" />
                      </Button>
                    </>
                  )}
                </div>
              </div>
              
              <div>
                <p className="text-sm text-muted-foreground">Network:</p>
                <p className="font-medium">Sepolia (Testnet)</p>
              </div>

              {user?.email && (
                <div>
                  <p className="text-sm text-muted-foreground">Email:</p>
                  <p className="font-medium">{user.email}</p>
                </div>
              )}
              
              <div>
                <p className="text-sm text-muted-foreground">Status:</p>
                <div className="flex items-center gap-2 mt-1">
                  <Badge 
                    variant="default" 
                    className={fullAddress
                      ? "bg-success/10 text-success border-success/20"
                      : "bg-muted text-muted-foreground"
                    }
                  >
                    {fullAddress ? 'Active' : 'Not Provisioned'}
                  </Badge>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="shadow-sm border-border">
          <CardHeader className="pb-3">
            <CardTitle className="text-xl">Key features enabled:</CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="space-y-2">
              {features.map((feature, index) => (
                <li key={index} className="flex items-start gap-2">
                  <Check className="h-5 w-5 text-success flex-shrink-0 mt-0.5" />
                  <span>{feature}</span>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>

        <Card className="shadow-sm border-border">
          <CardHeader className="pb-3">
            <CardTitle className="text-xl">Current balances (in this smart account):</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <p className="text-sm text-muted-foreground">
                {fullAddress
                  ? 'Token balances will appear here once contracts are deployed to Base Sepolia.'
                  : 'Connect your account to see balances.'}
              </p>
              
              {fullAddress && (
                <div className="pt-4">
                  <Button 
                    variant="outline" 
                    onClick={handleViewAllAssets}
                    className="flex items-center gap-2"
                  >
                    View full on-chain assets 
                    <ExternalLink className="h-4 w-4" />
                  </Button>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
