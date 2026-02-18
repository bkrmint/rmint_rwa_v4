'use client';

import { useState } from 'react';
import { Info, Plus, AlertCircle } from 'lucide-react';
import { toast } from 'sonner';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';

// Mock data for linked wallets
const mockLinkedWallets = [
  {
    id: '1',
    address: '0xPersonalMetaMask...XYZ',
    nickname: 'My MetaMask',
    dateAdded: 'Jul 01, 25'
  }
];

export default function LinkExternalWallet() {
  const [linkedWallets, setLinkedWallets] = useState(mockLinkedWallets);

  const handleLinkWallet = () => {
    // In a real implementation, this would open a modal to connect MetaMask or WalletConnect
    toast.info('Initiating wallet connection: MetaMask, WalletConnect');
    // This would typically request a signature to verify ownership
  };

  const handleUnlinkWallet = (walletId: string) => {
    // In a real implementation, this would call an API to remove the wallet link
    setLinkedWallets(wallets => wallets.filter(wallet => wallet.id !== walletId));
    toast.success('Wallet unlinked successfully');
  };

  return (
    <div className="w-full max-w-4xl mx-auto py-6">
      <div className="space-y-6">
        <h1 className="text-2xl font-bold tracking-tight">Linked external self-custodial wallets</h1>
        
        <Card className="shadow-sm border-border">
          <CardContent className="pt-6">
            <p className="text-sm text-muted-foreground">
              Link your personal EOA wallets (e.g., MetaMask) for withdrawals or future advanced Smart Account management options.
            </p>
          </CardContent>
        </Card>

        {/* Currently Linked External Wallets Section */}
        <Card className="shadow-sm border-border">
          <CardHeader className="pb-3">
            <CardTitle className="text-xl">Currently linked external wallets:</CardTitle>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-[300px]">Address</TableHead>
                  <TableHead>Nickname</TableHead>
                  <TableHead>Added on</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {linkedWallets.map((wallet) => (
                  <TableRow key={wallet.id}>
                    <TableCell className="font-mono">{wallet.address}</TableCell>
                    <TableCell>{wallet.nickname}</TableCell>
                    <TableCell>{wallet.dateAdded}</TableCell>
                    <TableCell className="text-right">
                      <Button 
                        variant="outline" 
                        size="sm"
                        onClick={() => handleUnlinkWallet(wallet.id)}
                      >
                        Unlink
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
                {linkedWallets.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={4} className="h-14 text-center text-muted-foreground italic">
                      (No additional wallets linked yet)
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>

            <div className="mt-6">
              <Button 
                variant="default" 
                className="flex items-center gap-2"
                onClick={handleLinkWallet}
              >
                <Plus className="h-4 w-4" />
                Link new external wallet
              </Button>
              
              <div className="mt-2 text-xs text-muted-foreground">
                <p>(This will initiate wallet connection: MetaMask, WalletConnect)</p>
                <p>(Requires signing a message to verify ownership)</p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* How Wallet Linking Works Section */}
        <Card className="shadow-sm border-border">
          <CardHeader className="pb-3">
            <CardTitle className="text-xl">How wallet linking works</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex items-start gap-2">
                <Info className="h-5 w-5 text-primary flex-shrink-0 mt-0.5" />
                <div>
                  <p className="font-medium">Verification process:</p>
                  <p className="text-sm text-muted-foreground">
                    When you link a wallet, you'll be asked to sign a message to prove ownership.
                  </p>
                </div>
              </div>
              
              <div className="flex items-start gap-2">
                <AlertCircle className="h-5 w-5 text-primary flex-shrink-0 mt-0.5" />
                <div>
                  <p className="font-medium">Security:</p>
                  <p className="text-sm text-muted-foreground">
                    Your linked wallets remain under your full control. RMINT never has access to your private keys.
                  </p>
                </div>
              </div>
              
              <div className="flex items-start gap-2">
                <AlertCircle className="h-5 w-5 text-primary flex-shrink-0 mt-0.5" />
                <div>
                  <p className="font-medium">Use cases:</p>
                  <p className="text-sm text-muted-foreground">
                    Linked wallets can be used for withdrawals from your Smart Account or as backup signing methods in future updates.
                  </p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
