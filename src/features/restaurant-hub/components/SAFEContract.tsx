"use client"
import Link from 'next/link';
import {
  Copy, ExternalLink, Coins, Landmark, CircleDollarSign, Send, ListChecks, Wallet, AlertTriangle, Users, User, UserPlus, GitCompareArrows, Hash, GitBranch,
  CheckCircle, Eye, Pencil, Play, X
} from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';

/**
 * SAFEContract component displays a comprehensive overview of a restaurant's Treasury Safe
 * including configuration, token balances, and allocation proposals.
 */
interface SAFEContractProps {
  restaurantName: string;
  safeAddress: string;
  safeName: string;
  owners: string[];
  signatureThreshold: string;
  safeNonce: number;
  safeVersion: string;
  tokenBalances: Array<{
    symbol: string;
    balance: string;
    type: string;
    icon?: React.ReactNode;
  }>;
  allocationPlan: {
    details: string;
    availableAmount: string;
    currency: string;
  };
}

const SAFEContract: React.FC<SAFEContractProps> = (props) => {
  const {
    restaurantName,
    safeAddress,
    safeName,
    owners,
    signatureThreshold,
    safeNonce,
    safeVersion,
    tokenBalances,
    allocationPlan,
  } = props;

  const truncateAddress = (address: string, startChars = 6, endChars = 4) => {
    if (!address) return '';
    return `${address.substring(0, startChars)}...${address.substring(address.length - endChars)}`;
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
  };

  return (
    <div className="w-full max-w-5xl mx-auto py-8">
      <div className="space-y-6 p-4 md:p-6 bg-background text-foreground">
        {/* Main heading */}
        <div className="space-y-1">
          <h1 className="text-3xl font-bold text-foreground mb-2">Treasury Safe Overview</h1>
          <p className="text-muted-foreground">Manage treasury settings and token allocations for {restaurantName}</p>
          <div className="flex items-center text-sm text-muted-foreground pt-2">
            <div className="flex items-center gap-1">
              <span className="font-medium text-sm">Safe Address:</span>
              <span className="font-mono">{truncateAddress(safeAddress, 10, 6)}</span>
              <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => copyToClipboard(safeAddress)}>
                <Copy className="h-4 w-4" />
              </Button>
              <Button variant="ghost" size="icon" className="h-7 w-7" asChild>
                <Link href={`https://polygonscan.com/address/${safeAddress}`} target="_blank" rel="noopener noreferrer">
                  <ExternalLink className="h-4 w-4" />
                </Link>
              </Button>
            </div>
            <div className="ml-auto">
              <span className="inline-flex items-center rounded-full bg-green-100 px-2.5 py-0.5 text-xs font-medium text-green-800">
                {safeName}
              </span>
            </div>
          </div>
        </div>

        {/* Token Balances */}
        <Card className="shadow-sm border-border">
            <CardHeader className="pb-3">
                <CardTitle className="text-base text-foreground">Token Balances</CardTitle>
                <p className="text-sm text-muted-foreground">Tokens held by this Safe</p>
            </CardHeader>
            <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    {tokenBalances.map((token, index) => (
                    <Card key={index} className={`shadow-sm border-border ${token.symbol === 'RMOT-SNG' ? 'bg-primary/10' : 'bg-muted/50'}`}>
                        <CardHeader className="pb-2 flex flex-row items-center justify-between">
                        <CardTitle className={`text-sm font-medium ${token.symbol === 'RMOT-SNG' ? 'text-primary' : 'text-muted-foreground'}`}>{token.symbol}</CardTitle>
                        {token.icon}
                        </CardHeader>
                        <CardContent>
                        <p className="text-2xl font-bold">{token.balance}</p>
                        <p className="text-xs text-muted-foreground">{token.type}</p>
                        </CardContent>
                    </Card>
                    ))}
                </div>
            </CardContent>
        </Card>

        {/* RMOT-SNG Allocation Proposals */}
        <Card className="shadow-sm border-border">
            <CardHeader className="pb-3">
                <CardTitle className="text-base text-foreground">RMOT-SNG Allocation Proposals</CardTitle>
                <p className="text-sm text-muted-foreground">Create and manage RMOT allocations from this treasury.</p>
            </CardHeader>
            <CardContent>
                <Tabs defaultValue="transfer" className="w-full">
                    <TabsList className="grid w-full grid-cols-3 bg-muted p-1 h-auto">
                    <TabsTrigger value="transfer" className="py-2"><Send className="h-4 w-4 mr-2"/>Transfer Tokens</TabsTrigger>
                    <TabsTrigger value="manage_wallets" className="py-2"><Wallet className="h-4 w-4 mr-2"/>Manage Wallets</TabsTrigger>
                    <TabsTrigger value="current_allocations" className="py-2"><ListChecks className="h-4 w-4 mr-2"/>Current Allocations</TabsTrigger>
                    </TabsList>
                    
                    <TabsContent value="transfer" className="pt-6">
                        <div className="space-y-6">
                            <Alert variant="default" className="bg-blue-50 border-blue-200">
                                <AlertTriangle className="h-4 w-4" />
                                <AlertTitle className="text-blue-800 font-medium">Review Allocation Plan</AlertTitle>
                                <AlertDescription className="text-blue-700">
                                Available to allocate: <span className="font-bold">{allocationPlan.availableAmount} {allocationPlan.currency}</span>. Plan: {allocationPlan.details}
                                </AlertDescription>
                            </Alert>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div className="space-y-2">
                                <label htmlFor="recipient" className="text-sm font-medium">Recipient Address</label>
                                <Input id="recipient" placeholder="0x..." className="h-10" />
                                </div>
                                <div className="space-y-2">
                                <label htmlFor="amount" className="text-sm font-medium">Amount ({allocationPlan.currency})</label>
                                <Input id="amount" type="number" placeholder="e.g., 10000" className="h-10" />
                                </div>
                            </div>
                            <div className="space-y-2">
                                <label htmlFor="notes" className="text-sm font-medium">Notes / Memo</label>
                                <Textarea id="notes" placeholder="Reason for transfer..." className="min-h-[100px] resize-none" />
                            </div>
                            <div className="pt-2">
                                <Button className="w-button-lg">
                                    <Send className="mr-2 h-4 w-4" /> Create & Sign Proposal
                                </Button>
                            </div>
                        </div>
                    </TabsContent>

                    <TabsContent value="manage_wallets" className="pt-6">
                        <div className="rounded-md bg-muted/50 p-8 text-center border-dashed border-2">
                            <h3 className="text-lg font-medium text-foreground mb-2">Whitelist Management</h3>
                            <p className="text-muted-foreground">Functionality to add/remove whitelisted wallets for receiving RMOT allocations will be here.</p>
                        </div>
                    </TabsContent>

                    <TabsContent value="current_allocations" className="pt-6">
                        <div className="rounded-md bg-muted/50 p-8 text-center border-dashed border-2">
                            <h3 className="text-lg font-medium text-foreground mb-2">Allocation Summary</h3>
                            <p className="text-muted-foreground">A summary of current allocations based on the plan will be displayed here.</p>
                        </div>
                    </TabsContent>
                </Tabs>
            </CardContent>
        </Card>

        {/* Pending Proposals */}
        <Card className="shadow-sm border-border">
          <CardHeader className="pb-3">
            <CardTitle className="text-base text-foreground">Pending Proposals</CardTitle>
            <p className="text-sm text-muted-foreground">Proposals requiring action from signatories</p>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* Proposal 1: Token Transfer */}
            <div className="p-4 rounded-lg bg-amber-50/50 border border-amber-200">
              <div className="flex justify-between items-start">
                <div>
                  <h4 className="font-semibold text-md">Token Transfer to Investor Pool</h4>
                  <p className="text-sm text-muted-foreground">SafeTxHash: 0xPropInv...</p>
                </div>
                <Badge variant="outline" className="bg-amber-100 text-amber-800 border-amber-200">Pending</Badge>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-4 text-sm">
                <div>
                  <p className="text-muted-foreground">To:</p>
                  <p className="font-mono">0xSaleK...def</p>
                </div>
                <div>
                  <p className="text-muted-foreground">Amount:</p>
                  <p>300,000 RMOT-SNG</p>
                </div>
                <div>
                  <p className="text-muted-foreground">Value:</p>
                  <p>0 ETH</p>
                </div>
              </div>
              <div className="flex flex-col md:flex-row justify-between items-start md:items-center mt-4 gap-4">
                <div className="flex items-center text-sm text-green-600">
                  <p>Signatures: 1/2 Needed (AdminUserX <CheckCircle className="inline-block h-4 w-4 ml-1" />)</p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <Button variant="outline" size="sm"><Eye className="h-4 w-4 mr-2" />View Details</Button>
                  <Button variant="default" size="sm" className="bg-green-600 hover:bg-green-700"><Pencil className="h-4 w-4 mr-2" />Sign</Button>
                  <Button variant="destructive" size="sm"><X className="h-4 w-4 mr-2" />Reject</Button>
                </div>
              </div>
            </div>

            {/* Proposal 2: Add New Owner */}
            <div className="p-4 rounded-lg bg-green-50/50 border border-green-200">
              <div className="flex justify-between items-start">
                <div>
                  <h4 className="font-semibold text-md">Add New Owner: 0xNewOwner...</h4>
                  <p className="text-sm text-muted-foreground">SafeTxHash: 0xPropOwn...</p>
                </div>
                <Badge variant="outline" className="bg-green-100 text-green-800 border-green-200">Ready to Execute</Badge>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-4 text-sm">
                <div>
                  <p className="text-muted-foreground">New Threshold:</p>
                  <p>2 of 4</p>
                </div>
                <div>
                  <p className="text-muted-foreground">Status:</p>
                  <p className="text-green-600">Ready to Execute (2/2 Sigs)</p>
                </div>
                <div>
                  <p className="text-muted-foreground">All signatures collected</p>
                </div>
              </div>
              <div className="flex justify-end items-center mt-4">
                <div className="flex flex-wrap items-center gap-2">
                  <Button variant="outline" size="sm"><Eye className="h-4 w-4 mr-2" />View Details</Button>
                  <Button variant="default" size="sm" className="bg-green-600 hover:bg-green-700"><Play className="h-4 w-4 mr-2" />Execute</Button>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default SAFEContract;