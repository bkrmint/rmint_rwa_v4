'use client';

import { useState } from 'react';
import { Check, Copy, ExternalLink, Eye } from 'lucide-react';
import { toast } from 'sonner';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';

// Mock data for the smart account
const mockSmartAccountData = {
  address: '0xInvestorSmartAccountBob...XYZ',
  fullAddress: '0xInvestorSmartAccountBob1234567890XYZ',
  network: 'Polygon (Base L2)',
  status: 'Active',
  provisionedDate: 'Feb 05, 2025',
  features: [
    'Gas sponsorship by RMINT for platform actions.',
    'Seedless experience (managed via your chosen signers).',
  ],
  balances: [
    {
      token: 'RMOT-SNG (Sunset Grill)',
      balance: '100',
      viewHolding: true
    },
    {
      token: 'RMUSD',
      balance: '$550.00',
      viewHolding: false
    }
  ]
};

export default function SmartAccountOverview() {
  const [copied, setCopied] = useState(false);

  const handleCopyAddress = () => {
    navigator.clipboard.writeText(mockSmartAccountData.fullAddress);
    setCopied(true);
    toast.success('Address copied to clipboard');
    setTimeout(() => setCopied(false), 2000);
  };

  const handleViewAddress = () => {
    // In a real implementation, this would open a modal with the full address
    toast.info(`Full address: ${mockSmartAccountData.fullAddress}`);
  };

  const handleViewHolding = (token: string) => {
    // In a real implementation, this would navigate to the token details page
    toast.info(`Navigate to ${token} details`);
  };

  const handleViewAllAssets = () => {
    // In a real implementation, this would navigate to the assets page
    toast.info('Navigate to all on-chain assets page');
  };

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

        {/* Smart Account Details Section */}
        <Card className="shadow-sm border-border">
          <CardHeader className="pb-3">
            <CardTitle className="text-xl">Smart account details:</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div>
                <p className="text-sm text-muted-foreground">Address:</p>
                <div className="flex items-center gap-2 mt-1">
                  <p className="font-medium font-mono">{mockSmartAccountData.address}</p>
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
                </div>
              </div>
              
              <div>
                <p className="text-sm text-muted-foreground">Network:</p>
                <p className="font-medium">{mockSmartAccountData.network}</p>
              </div>
              
              <div>
                <p className="text-sm text-muted-foreground">Status:</p>
                <div className="flex items-center gap-2 mt-1">
                  <Badge 
                    variant="default" 
                    className="bg-success/10 text-success border-success/20"
                  >
                    {mockSmartAccountData.status}
                  </Badge>
                  <span className="text-sm text-muted-foreground">
                    (Provisioned: {mockSmartAccountData.provisionedDate})
                  </span>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Key Features Section */}
        <Card className="shadow-sm border-border">
          <CardHeader className="pb-3">
            <CardTitle className="text-xl">Key features enabled:</CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="space-y-2">
              {mockSmartAccountData.features.map((feature, index) => (
                <li key={index} className="flex items-start gap-2">
                  <Check className="h-5 w-5 text-success flex-shrink-0 mt-0.5" />
                  <span>{feature}</span>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>

        {/* Current Balances Section */}
        <Card className="shadow-sm border-border">
          <CardHeader className="pb-3">
            <CardTitle className="text-xl">Current balances (in this smart account):</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {mockSmartAccountData.balances.map((item, index) => (
                <div key={index} className="flex justify-between items-center">
                  <div className="flex flex-col">
                    <p className="font-medium">{item.token}:</p>
                    <p className="text-lg">{item.balance}</p>
                  </div>
                  {item.viewHolding && (
                    <Button 
                      variant="outline" 
                      size="sm" 
                      onClick={() => handleViewHolding(item.token)}
                    >
                      View holding
                    </Button>
                  )}
                </div>
              ))}
              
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
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
