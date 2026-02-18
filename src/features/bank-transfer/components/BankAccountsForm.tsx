'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { PlusCircle, AlertCircle } from 'lucide-react';
import { toast } from 'sonner';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';

// Sample data for linked bank accounts
const mockLinkedAccounts = [
  {
    id: '1',
    bankName: 'Bank of America',
    accountNickname: 'Personal Checking',
    lastFour: '4567',
    status: 'verified'
  },
  {
    id: '2',
    bankName: 'Chase',
    accountNickname: 'Business Account',
    lastFour: '8901',
    status: 'pending'
  },
];

// Sample data for deposit activity
const mockDepositActivity = [
  {
    id: '1',
    date: '2023-05-15',
    amount: 1000.00,
    status: 'completed',
    reference: 'DEP-12345'
  },
  {
    id: '2',
    date: '2023-05-10',
    amount: 500.00,
    status: 'completed',
    reference: 'DEP-12344'
  },
  {
    id: '3',
    date: '2023-05-01',
    amount: 250.00,
    status: 'processing',
    reference: 'DEP-12343'
  },
];

export default function BankAccountsForm() {
  const router = useRouter();
  const [linkedAccounts, setLinkedAccounts] = useState(mockLinkedAccounts);
  const [depositActivity] = useState(mockDepositActivity);
  
  // Navigate to the bank account linking page
  const handleLinkBankAccount = () => {
    // Navigate to the Stripe form page
    router.push('/investor/banking/link');
  };

  // Handler for removing a bank account
  const handleRemoveAccount = (accountId: string) => {
    setLinkedAccounts(accounts => accounts.filter(account => account.id !== accountId));
    toast.success('Bank account successfully removed');
  };

  // Handler for verifying a pending account
  const handleVerifyAccount = (accountId: string) => {
    setLinkedAccounts(accounts => 
      accounts.map(account => 
        account.id === accountId 
          ? { ...account, status: 'verified' } 
          : account
      )
    );
    toast.success('Bank account successfully verified');
  };

  return (
    <div className="w-full max-w-4xl mx-auto py-6">
      <div className="space-y-6">
        <h1 className="text-2xl font-bold tracking-tight">Manage bank accounts</h1>
        <p className="text-muted-foreground">Connect your bank accounts for USD deposits via Stripe/ACH</p>
        
        <Card className="shadow-sm border-border">
          <CardContent className="pt-6">
            <p className="text-sm text-muted-foreground mb-0">
              Securely link your bank account to deposit USD, which can then be used to acquire RMUSD or invest directly (if supported).
            </p>
          </CardContent>
        </Card>

        {/* Linked Bank Accounts Section */}
        <Card className="shadow-sm border-border">
          <CardHeader className="pb-3">
            <CardTitle className="text-xl">Linked bank accounts:</CardTitle>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Bank name</TableHead>
                  <TableHead>Account nickname</TableHead>
                  <TableHead>Last 4</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {linkedAccounts.length > 0 ? (
                  linkedAccounts.map((account) => (
                    <TableRow key={account.id}>
                      <TableCell>{account.bankName}</TableCell>
                      <TableCell>{account.accountNickname}</TableCell>
                      <TableCell>{account.lastFour}</TableCell>
                      <TableCell>
                        <Badge variant={account.status === 'verified' ? 'default' : 'secondary'} className={
                          account.status === 'verified' ? 'bg-success/10 text-success border-success/20' : 'bg-warning/10 text-warning border-warning/20'
                        }>
                          {account.status === 'verified' ? 'Verified' : 'Pending'}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        {account.status === 'verified' ? (
                          <Button variant="outline" size="sm" onClick={() => handleRemoveAccount(account.id)}>
                            Remove
                          </Button>
                        ) : (
                          <Button variant="outline" size="sm" onClick={() => handleVerifyAccount(account.id)}>
                            Verify
                          </Button>
                        )}
                      </TableCell>
                    </TableRow>
                  ))
                ) : (
                  <TableRow>
                    <TableCell colSpan={5} className="text-center py-6 text-muted-foreground">
                      No bank accounts linked yet
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </CardContent>
        </Card>

        {/* Link New Bank Account Section */}
        <Card className="shadow-sm border-border">
          <CardContent className="pt-6">
            <div className="flex flex-col items-center justify-center space-y-4 py-6">
              <Button 
                onClick={handleLinkBankAccount}
                variant="outline"
                className="flex items-center gap-2"
              >
                <PlusCircle className="h-5 w-5" />
                Link new bank account via Stripe/Plaid
              </Button>
              <p className="text-xs text-muted-foreground">
                (This initiates the Stripe/Plaid Link flow for ACH setup)
              </p>
            </div>
          </CardContent>
        </Card>

        {/* Recent Deposit Activity Section */}
        <Card className="shadow-sm border-border">
          <CardHeader className="pb-3">
            <CardTitle className="text-xl">Recent USD deposit activity (via bank transfer):</CardTitle>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Date</TableHead>
                  <TableHead>Amount (USD)</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>RMINT destination</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {depositActivity.length > 0 ? (
                  depositActivity.map((transaction) => (
                    <TableRow key={transaction.id}>
                      <TableCell>{transaction.date}</TableCell>
                      <TableCell>${transaction.amount.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</TableCell>
                      <TableCell>
                        <Badge variant={transaction.status === 'completed' ? 'default' : 'secondary'} className={
                          transaction.status === 'completed' ? 'bg-success/10 text-success border-success/20' : 'bg-warning/10 text-warning border-warning/20'
                        }>
                          {transaction.status === 'completed' ? 'Completed' : 'Pending'}
                        </Badge>
                      </TableCell>
                      <TableCell>{transaction.reference}</TableCell>
                    </TableRow>
                  ))
                ) : (
                  <TableRow>
                    <TableCell colSpan={4} className="text-center py-6 text-muted-foreground">
                      No deposit activity yet
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </CardContent>
        </Card>

        {/* Footer Information */}
        <Alert variant="default" className="bg-muted/50 border-border text-sm text-muted-foreground">
          <AlertCircle className="h-5 w-5" />
          <AlertDescription>
            <h3 className="font-semibold mb-2">Important Information:</h3>
            <ul className="list-disc pl-5 space-y-1">
              <li>ACH transfers typically take 1-3 business days to process</li>
              <li>Your bank account details are securely stored with our payment processor</li>
              <li>RMINT never directly accesses or stores your bank account credentials</li>
              <li>A small test deposit may be made to verify new accounts before they can be used for larger transfers</li>
            </ul>
          </AlertDescription>
        </Alert>
      </div>
    </div>
  );
}
