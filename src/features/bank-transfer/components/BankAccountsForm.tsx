"use client";

import { useState, useEffect, useCallback } from "react";
import { useCopilotReadable, useCopilotAction } from "@copilotkit/react-core";
import {
  PlusCircle,
  AlertCircle,
  Loader2,
  Trash2,
  CheckCircle,
  DollarSign,
  RefreshCw,
} from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "@/hooks/useAuth";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

interface BankAccount {
  id: string;
  bankName: string;
  accountNickname: string | null;
  lastFour: string;
  status: "pending" | "verified" | "removed";
  createdAt: string;
}

interface Transaction {
  id: string;
  type: string;
  amount: string;
  currency: string;
  status: string;
  reference: string | null;
  createdAt: string;
  bankName: string | null;
  lastFour: string | null;
}

export default function BankAccountsForm() {
  const { authFetch } = useAuth();
  const [accounts, setAccounts] = useState<BankAccount[]>([]);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loadingAccounts, setLoadingAccounts] = useState(true);
  const [loadingTransactions, setLoadingTransactions] = useState(true);
  const [removingId, setRemovingId] = useState<string | null>(null);
  const [verifyingId, setVerifyingId] = useState<string | null>(null);

  const [showAddDialog, setShowAddDialog] = useState(false);
  const [addForm, setAddForm] = useState({
    bankName: "",
    accountNickname: "",
    lastFour: "",
  });
  const [addingAccount, setAddingAccount] = useState(false);

  const [showDepositDialog, setShowDepositDialog] = useState(false);
  const [depositAccountId, setDepositAccountId] = useState<string | null>(null);
  const [depositAmount, setDepositAmount] = useState("");
  const [depositing, setDepositing] = useState(false);

  useCopilotReadable({
    description: "Linked bank accounts for ACH deposits. Each account has a status (pending, verified, removed) and last 4 digits.",
    value: { accounts, accountCount: accounts.length, hasVerifiedAccount: accounts.some(a => a.status === "verified") },
  }, [accounts]);

  useCopilotReadable({
    description: "Recent deposit activity showing USD deposits from linked bank accounts.",
    value: { transactions, transactionCount: transactions.length },
  }, [transactions]);

  useCopilotAction({
    name: "linkBankAccount",
    description: "Open the dialog to link a new bank account for ACH deposits.",
    handler: () => {
      setShowAddDialog(true);
      return "Opened the link bank account dialog. The user can now enter their bank details.";
    },
  });

  useCopilotAction({
    name: "verifyBankAccount",
    description: "Verify a pending bank account by its ID. Only works for accounts with status 'pending'.",
    parameters: [
      { name: "accountId", type: "string", description: "The ID of the bank account to verify", required: true },
    ],
    handler: async ({ accountId }: { accountId: string }) => {
      const account = accounts.find(a => a.id === accountId && a.status === "pending");
      if (!account) return "Account not found or not in pending status.";
      await handleVerifyAccount(accountId);
      return `Verification initiated for ${account.bankName} (••••${account.lastFour}).`;
    },
  }, [accounts]);

  useCopilotAction({
    name: "depositFunds",
    description: "Open the deposit dialog for a verified bank account. Requires an account ID and optionally a pre-filled amount.",
    parameters: [
      { name: "accountId", type: "string", description: "The ID of the verified bank account to deposit from", required: true },
      { name: "amount", type: "string", description: "Optional USD amount to pre-fill" },
    ],
    handler: ({ accountId, amount }: { accountId: string; amount?: string }) => {
      const account = accounts.find(a => a.id === accountId && a.status === "verified");
      if (!account) return "Account not found or not verified. Only verified accounts can make deposits.";
      setDepositAccountId(accountId);
      if (amount) setDepositAmount(amount);
      setShowDepositDialog(true);
      return `Opened deposit dialog for ${account.bankName} (••••${account.lastFour}).${amount ? ` Pre-filled amount: $${amount}.` : ""}`;
    },
  }, [accounts]);

  const fetchAccounts = useCallback(async () => {
    try {
      setLoadingAccounts(true);
      const res = await authFetch("/api/bank-accounts");
      if (!res.ok) throw new Error("Failed to fetch accounts");
      const data = await res.json();
      setAccounts(
        (data.accounts || []).filter(
          (a: BankAccount) => a.status !== "removed"
        )
      );
    } catch (err) {
      console.error(err);
      toast.error("Failed to load bank accounts");
    } finally {
      setLoadingAccounts(false);
    }
  }, [authFetch]);

  const fetchTransactions = useCallback(async () => {
    try {
      setLoadingTransactions(true);
      const res = await authFetch("/api/bank-transactions");
      if (!res.ok) throw new Error("Failed to fetch transactions");
      const data = await res.json();
      setTransactions(data.transactions || []);
    } catch (err) {
      console.error(err);
      toast.error("Failed to load deposit history");
    } finally {
      setLoadingTransactions(false);
    }
  }, [authFetch]);

  useEffect(() => {
    fetchAccounts();
    fetchTransactions();
  }, [fetchAccounts, fetchTransactions]);

  const handleRemoveAccount = async (accountId: string) => {
    setRemovingId(accountId);
    try {
      const res = await authFetch(`/api/bank-accounts/${accountId}`, {
        method: "DELETE",
      });
      if (!res.ok) throw new Error("Failed to remove account");
      toast.success("Bank account removed");
      fetchAccounts();
    } catch {
      toast.error("Failed to remove bank account");
    } finally {
      setRemovingId(null);
    }
  };

  const handleVerifyAccount = async (accountId: string) => {
    setVerifyingId(accountId);
    try {
      const res = await authFetch(`/api/bank-accounts/${accountId}/verify`, {
        method: "POST",
      });
      if (!res.ok) throw new Error("Failed to verify account");
      toast.success("Bank account verified");
      fetchAccounts();
    } catch {
      toast.error("Failed to verify bank account");
    } finally {
      setVerifyingId(null);
    }
  };

  const handleAddAccount = async () => {
    if (!addForm.bankName.trim() || !addForm.lastFour.trim()) {
      toast.error("Bank name and last 4 digits are required");
      return;
    }
    setAddingAccount(true);
    try {
      const res = await authFetch("/api/bank-accounts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          bankName: addForm.bankName.trim(),
          accountNickname: addForm.accountNickname.trim() || null,
          lastFour: addForm.lastFour.trim(),
        }),
      });
      if (!res.ok) throw new Error("Failed to link account");
      toast.success("Bank account linked successfully");
      setShowAddDialog(false);
      setAddForm({ bankName: "", accountNickname: "", lastFour: "" });
      fetchAccounts();
    } catch {
      toast.error("Failed to link bank account");
    } finally {
      setAddingAccount(false);
    }
  };

  const handleDeposit = async () => {
    if (!depositAccountId || !depositAmount || Number(depositAmount) <= 0) {
      toast.error("Please enter a valid deposit amount");
      return;
    }
    setDepositing(true);
    try {
      const res = await authFetch("/api/bank-transactions/deposit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          bankAccountId: depositAccountId,
          amount: Number(depositAmount),
        }),
      });
      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || "Failed to initiate deposit");
      }
      toast.success("Deposit initiated successfully");
      setShowDepositDialog(false);
      setDepositAmount("");
      setDepositAccountId(null);
      fetchTransactions();
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Failed to initiate deposit"
      );
    } finally {
      setDepositing(false);
    }
  };

  const statusBadge = (status: string) => {
    const styles: Record<string, string> = {
      verified: "bg-success/10 text-success border-success/20",
      completed: "bg-success/10 text-success border-success/20",
      pending: "bg-warning/10 text-warning border-warning/20",
      processing: "bg-blue-100 text-blue-700 border-blue-200",
      failed: "bg-destructive/10 text-destructive border-destructive/20",
    };
    return (
      <Badge
        variant="secondary"
        className={styles[status] || "bg-muted text-muted-foreground"}
      >
        {status.charAt(0).toUpperCase() + status.slice(1)}
      </Badge>
    );
  };

  const verifiedAccounts = accounts.filter((a) => a.status === "verified");

  return (
    <div className="w-full max-w-4xl mx-auto py-6">
      <div className="space-y-6">
        <h1 className="text-2xl font-bold tracking-tight">
          Manage bank accounts
        </h1>
        <p className="text-muted-foreground">
          Connect your bank accounts for USD deposits via ACH
        </p>

        <Card className="shadow-sm border-border">
          <CardContent className="pt-6">
            <p className="text-sm text-muted-foreground mb-0">
              Securely link your bank account to deposit USD, which can then be
              used to acquire RMUSD or invest directly (if supported).
            </p>
          </CardContent>
        </Card>

        {/* Linked Bank Accounts */}
        <Card className="shadow-sm border-border">
          <CardHeader className="pb-3 flex flex-row items-center justify-between">
            <CardTitle className="text-xl">Linked bank accounts</CardTitle>
            <Button
              variant="ghost"
              size="sm"
              onClick={fetchAccounts}
              disabled={loadingAccounts}
            >
              <RefreshCw
                className={`h-4 w-4 ${loadingAccounts ? "animate-spin" : ""}`}
              />
            </Button>
          </CardHeader>
          <CardContent>
            {loadingAccounts ? (
              <div className="space-y-3">
                {[1, 2].map((i) => (
                  <Skeleton key={i} className="h-12 w-full" />
                ))}
              </div>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Bank name</TableHead>
                    <TableHead>Nickname</TableHead>
                    <TableHead>Last 4</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {accounts.length > 0 ? (
                    accounts.map((account) => (
                      <TableRow key={account.id}>
                        <TableCell className="font-medium">
                          {account.bankName}
                        </TableCell>
                        <TableCell>
                          {account.accountNickname || "—"}
                        </TableCell>
                        <TableCell>••••{account.lastFour}</TableCell>
                        <TableCell>{statusBadge(account.status)}</TableCell>
                        <TableCell>
                          <div className="flex gap-2">
                            {account.status === "pending" && (
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={() =>
                                  handleVerifyAccount(account.id)
                                }
                                disabled={verifyingId === account.id}
                              >
                                {verifyingId === account.id ? (
                                  <Loader2 className="h-3 w-3 animate-spin" />
                                ) : (
                                  <CheckCircle className="h-3 w-3" />
                                )}
                                <span className="ml-1">Verify</span>
                              </Button>
                            )}
                            {account.status === "verified" && (
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={() => {
                                  setDepositAccountId(account.id);
                                  setShowDepositDialog(true);
                                }}
                              >
                                <DollarSign className="h-3 w-3" />
                                <span className="ml-1">Deposit</span>
                              </Button>
                            )}
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() =>
                                handleRemoveAccount(account.id)
                              }
                              disabled={removingId === account.id}
                              className="text-destructive hover:text-destructive"
                            >
                              {removingId === account.id ? (
                                <Loader2 className="h-3 w-3 animate-spin" />
                              ) : (
                                <Trash2 className="h-3 w-3" />
                              )}
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))
                  ) : (
                    <TableRow>
                      <TableCell
                        colSpan={5}
                        className="text-center py-6 text-muted-foreground"
                      >
                        No bank accounts linked yet
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            )}
          </CardContent>
        </Card>

        {/* Link New Bank Account */}
        <Card className="shadow-sm border-border">
          <CardContent className="pt-6">
            <div className="flex flex-col items-center justify-center space-y-4 py-6">
              <Button
                onClick={() => setShowAddDialog(true)}
                variant="outline"
                className="flex items-center gap-2"
              >
                <PlusCircle className="h-5 w-5" />
                Link new bank account
              </Button>
              <p className="text-xs text-muted-foreground">
                Connect your US bank account for ACH deposits
              </p>
            </div>
          </CardContent>
        </Card>

        {/* Recent Deposit Activity */}
        <Card className="shadow-sm border-border">
          <CardHeader className="pb-3 flex flex-row items-center justify-between">
            <CardTitle className="text-xl">Recent deposit activity</CardTitle>
            <Button
              variant="ghost"
              size="sm"
              onClick={fetchTransactions}
              disabled={loadingTransactions}
            >
              <RefreshCw
                className={`h-4 w-4 ${loadingTransactions ? "animate-spin" : ""}`}
              />
            </Button>
          </CardHeader>
          <CardContent>
            {loadingTransactions ? (
              <div className="space-y-3">
                {[1, 2, 3].map((i) => (
                  <Skeleton key={i} className="h-10 w-full" />
                ))}
              </div>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Date</TableHead>
                    <TableHead>Amount (USD)</TableHead>
                    <TableHead>From</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Reference</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {transactions.length > 0 ? (
                    transactions.map((tx) => (
                      <TableRow key={tx.id}>
                        <TableCell>
                          {new Date(tx.createdAt).toLocaleDateString()}
                        </TableCell>
                        <TableCell className="font-medium">
                          $
                          {Number(tx.amount).toLocaleString("en-US", {
                            minimumFractionDigits: 2,
                            maximumFractionDigits: 2,
                          })}
                        </TableCell>
                        <TableCell>
                          {tx.bankName
                            ? `${tx.bankName} ••${tx.lastFour}`
                            : "—"}
                        </TableCell>
                        <TableCell>{statusBadge(tx.status)}</TableCell>
                        <TableCell className="font-mono text-xs">
                          {tx.reference || "—"}
                        </TableCell>
                      </TableRow>
                    ))
                  ) : (
                    <TableRow>
                      <TableCell
                        colSpan={5}
                        className="text-center py-6 text-muted-foreground"
                      >
                        No deposit activity yet
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            )}
          </CardContent>
        </Card>

        <Alert
          variant="default"
          className="bg-muted/50 border-border text-sm text-muted-foreground"
        >
          <AlertCircle className="h-5 w-5" />
          <AlertDescription>
            <h3 className="font-semibold mb-2">Important Information:</h3>
            <ul className="list-disc pl-5 space-y-1">
              <li>
                ACH transfers typically take 1-3 business days to process
              </li>
              <li>
                Your bank account details are securely stored with our payment
                processor
              </li>
              <li>
                RMINT never directly accesses or stores your bank account
                credentials
              </li>
              <li>
                New accounts start in &quot;Pending&quot; status until verified
              </li>
            </ul>
          </AlertDescription>
        </Alert>
      </div>

      {/* Add Bank Account Dialog */}
      <Dialog open={showAddDialog} onOpenChange={setShowAddDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Link a bank account</DialogTitle>
            <DialogDescription>
              Enter your bank account details. Once linked, you can verify it
              and start making deposits.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="space-y-2">
              <Label htmlFor="bankName">Bank name *</Label>
              <Input
                id="bankName"
                placeholder="e.g. Bank of America"
                value={addForm.bankName}
                onChange={(e) =>
                  setAddForm((f) => ({ ...f, bankName: e.target.value }))
                }
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="nickname">Account nickname</Label>
              <Input
                id="nickname"
                placeholder="e.g. Personal Checking"
                value={addForm.accountNickname}
                onChange={(e) =>
                  setAddForm((f) => ({
                    ...f,
                    accountNickname: e.target.value,
                  }))
                }
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="lastFour">Last 4 digits of account *</Label>
              <Input
                id="lastFour"
                placeholder="1234"
                maxLength={4}
                value={addForm.lastFour}
                onChange={(e) =>
                  setAddForm((f) => ({
                    ...f,
                    lastFour: e.target.value.replace(/\D/g, ""),
                  }))
                }
              />
            </div>
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setShowAddDialog(false)}
              disabled={addingAccount}
            >
              Cancel
            </Button>
            <Button onClick={handleAddAccount} disabled={addingAccount}>
              {addingAccount && (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              )}
              Link account
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Deposit Dialog */}
      <Dialog open={showDepositDialog} onOpenChange={setShowDepositDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Initiate a deposit</DialogTitle>
            <DialogDescription>
              Enter the amount to deposit from your linked bank account via ACH
              transfer. Processing typically takes 1-3 business days.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="space-y-2">
              <Label htmlFor="depositFrom">From account</Label>
              <Input
                id="depositFrom"
                disabled
                value={
                  verifiedAccounts.find((a) => a.id === depositAccountId)
                    ? `${verifiedAccounts.find((a) => a.id === depositAccountId)?.bankName} ••••${verifiedAccounts.find((a) => a.id === depositAccountId)?.lastFour}`
                    : ""
                }
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="depositAmount">Amount (USD) *</Label>
              <Input
                id="depositAmount"
                type="number"
                min="1"
                step="0.01"
                placeholder="100.00"
                value={depositAmount}
                onChange={(e) => setDepositAmount(e.target.value)}
              />
            </div>
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => {
                setShowDepositDialog(false);
                setDepositAmount("");
                setDepositAccountId(null);
              }}
              disabled={depositing}
            >
              Cancel
            </Button>
            <Button onClick={handleDeposit} disabled={depositing}>
              {depositing && (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              )}
              Initiate deposit
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
