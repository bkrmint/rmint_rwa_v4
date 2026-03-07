"use client";

import { useState, useEffect, useCallback } from "react";
import {
  Info,
  Plus,
  AlertCircle,
  Wallet,
  Trash2,
  Loader2,
  RefreshCw,
  Check,
  Copy,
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
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";

interface LinkedWallet {
  id: string;
  address: string;
  nickname: string | null;
  walletType: string;
  linkedAt: string;
}

interface EthereumProvider {
  request: (args: { method: string; params?: unknown[] }) => Promise<unknown>;
  isMetaMask?: boolean;
}

declare global {
  interface Window {
    ethereum?: EthereumProvider;
  }
}

function truncateAddress(address: string): string {
  if (address.length <= 12) return address;
  return `${address.slice(0, 6)}...${address.slice(-4)}`;
}

export default function LinkExternalWallet() {
  const [wallets, setWallets] = useState<LinkedWallet[]>([]);
  const [loading, setLoading] = useState(true);
  const [unlinkingId, setUnlinkingId] = useState<string | null>(null);
  const [showLinkDialog, setShowLinkDialog] = useState(false);
  const [nickname, setNickname] = useState("");
  const [linkStep, setLinkStep] = useState<
    "connect" | "sign" | "saving" | "done"
  >("connect");
  const [copiedAddr, setCopiedAddr] = useState<string | null>(null);
  const [externalAddress, setExternalAddress] = useState<string | null>(null);
  const [connecting, setConnecting] = useState(false);

  const { walletAddress: smartAccountAddress, authFetch } = useAuth();

  const hasInjectedWallet =
    typeof window !== "undefined" && !!window.ethereum;

  const fetchWallets = useCallback(async () => {
    try {
      setLoading(true);
      const res = await authFetch("/api/wallets/linked");
      if (!res.ok) throw new Error("Failed to fetch wallets");
      const data = await res.json();
      setWallets(data.wallets || []);
    } catch (err) {
      console.error(err);
      toast.error("Failed to load linked wallets");
    } finally {
      setLoading(false);
    }
  }, [authFetch]);

  useEffect(() => {
    fetchWallets();
  }, [fetchWallets]);

  const handleStartLink = () => {
    setShowLinkDialog(true);
    setLinkStep("connect");
    setNickname("");
    setExternalAddress(null);
  };

  const handleConnectMetaMask = async () => {
    if (!window.ethereum) {
      toast.error("No wallet extension detected. Please install MetaMask.");
      return;
    }
    setConnecting(true);
    try {
      const accounts = (await window.ethereum.request({
        method: "eth_requestAccounts",
      })) as string[];

      if (accounts && accounts.length > 0) {
        setExternalAddress(accounts[0]);
        setLinkStep("sign");
      } else {
        toast.error("No accounts returned from wallet");
      }
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Failed to connect wallet"
      );
    } finally {
      setConnecting(false);
    }
  };

  const handleSignAndLink = async () => {
    if (!externalAddress || !smartAccountAddress || !window.ethereum) {
      toast.error("Wallet not connected or smart account unavailable");
      return;
    }

    setLinkStep("saving");
    try {
      const message = `I am linking this wallet to my RMINT account: ${smartAccountAddress}`;
      const hexMessage = `0x${Array.from(new TextEncoder().encode(message))
        .map((b) => b.toString(16).padStart(2, "0"))
        .join("")}`;

      const signature = (await window.ethereum.request({
        method: "personal_sign",
        params: [hexMessage, externalAddress],
      })) as string;

      const res = await authFetch("/api/wallets/link", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          address: externalAddress,
          nickname: nickname.trim() || null,
          walletType: window.ethereum.isMetaMask ? "metamask" : "other",
          verificationSignature: signature,
        }),
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || "Failed to link wallet");
      }

      toast.success("Wallet linked successfully!");
      setLinkStep("done");
      setShowLinkDialog(false);
      setExternalAddress(null);
      fetchWallets();
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Failed to link wallet"
      );
      setLinkStep("sign");
    }
  };

  const handleUnlink = async (walletId: string) => {
    setUnlinkingId(walletId);
    try {
      const res = await authFetch(`/api/wallets/linked/${walletId}`, {
        method: "DELETE",
      });
      if (!res.ok) throw new Error("Failed to unlink wallet");
      toast.success("Wallet unlinked");
      fetchWallets();
    } catch {
      toast.error("Failed to unlink wallet");
    } finally {
      setUnlinkingId(null);
    }
  };

  const handleCopyAddress = (addr: string) => {
    navigator.clipboard.writeText(addr);
    setCopiedAddr(addr);
    setTimeout(() => setCopiedAddr(null), 2000);
  };

  return (
    <div className="w-full max-w-4xl mx-auto py-6">
      <div className="space-y-6">
        <h1 className="text-2xl font-bold tracking-tight">
          Linked external self-custodial wallets
        </h1>

        <Card className="shadow-sm border-border">
          <CardContent className="pt-6">
            <p className="text-sm text-muted-foreground">
              Link your personal EOA wallets (e.g., MetaMask) for withdrawals or
              future advanced Smart Account management options.
            </p>
          </CardContent>
        </Card>

        {/* Linked Wallets Table */}
        <Card className="shadow-sm border-border">
          <CardHeader className="pb-3 flex flex-row items-center justify-between">
            <CardTitle className="text-xl">
              Currently linked external wallets
            </CardTitle>
            <Button
              variant="ghost"
              size="sm"
              onClick={fetchWallets}
              disabled={loading}
            >
              <RefreshCw
                className={`h-4 w-4 ${loading ? "animate-spin" : ""}`}
              />
            </Button>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="space-y-3">
                <Skeleton className="h-12 w-full" />
                <Skeleton className="h-12 w-full" />
              </div>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="w-[300px]">Address</TableHead>
                    <TableHead>Nickname</TableHead>
                    <TableHead>Type</TableHead>
                    <TableHead>Linked on</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {wallets.length > 0 ? (
                    wallets.map((w) => (
                      <TableRow key={w.id}>
                        <TableCell className="font-mono">
                          <div className="flex items-center gap-1">
                            {truncateAddress(w.address)}
                            <Button
                              variant="ghost"
                              size="sm"
                              className="h-6 w-6 p-0"
                              onClick={() => handleCopyAddress(w.address)}
                            >
                              {copiedAddr === w.address ? (
                                <Check className="h-3 w-3" />
                              ) : (
                                <Copy className="h-3 w-3" />
                              )}
                            </Button>
                          </div>
                        </TableCell>
                        <TableCell>{w.nickname || "—"}</TableCell>
                        <TableCell>
                          <Badge variant="secondary">{w.walletType}</Badge>
                        </TableCell>
                        <TableCell>
                          {new Date(w.linkedAt).toLocaleDateString()}
                        </TableCell>
                        <TableCell className="text-right">
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleUnlink(w.id)}
                            disabled={unlinkingId === w.id}
                            className="text-destructive hover:text-destructive"
                          >
                            {unlinkingId === w.id ? (
                              <Loader2 className="h-4 w-4 animate-spin" />
                            ) : (
                              <Trash2 className="h-4 w-4" />
                            )}
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))
                  ) : (
                    <TableRow>
                      <TableCell
                        colSpan={5}
                        className="h-14 text-center text-muted-foreground italic"
                      >
                        No additional wallets linked yet
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            )}

            <div className="mt-6">
              <Button
                variant="default"
                className="flex items-center gap-2"
                onClick={handleStartLink}
              >
                <Plus className="h-4 w-4" />
                Link new external wallet
              </Button>
              <p className="mt-2 text-xs text-muted-foreground">
                Requires MetaMask or another Web3 wallet + signing a message to
                verify ownership
              </p>
            </div>
          </CardContent>
        </Card>

        {/* Info Cards */}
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
                    When you link a wallet, you&apos;ll be asked to sign a
                    message to prove ownership.
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-2">
                <AlertCircle className="h-5 w-5 text-primary flex-shrink-0 mt-0.5" />
                <div>
                  <p className="font-medium">Security:</p>
                  <p className="text-sm text-muted-foreground">
                    Your linked wallets remain under your full control. RMINT
                    never has access to your private keys.
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-2">
                <Wallet className="h-5 w-5 text-primary flex-shrink-0 mt-0.5" />
                <div>
                  <p className="font-medium">Use cases:</p>
                  <p className="text-sm text-muted-foreground">
                    Linked wallets can be used for withdrawals from your Smart
                    Account or as backup signing methods.
                  </p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Link Wallet Dialog */}
      <Dialog
        open={showLinkDialog}
        onOpenChange={(open) => {
          if (!open) {
            setShowLinkDialog(false);
            setLinkStep("connect");
            setExternalAddress(null);
          }
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Link an external wallet</DialogTitle>
            <DialogDescription>
              {linkStep === "connect" &&
                "Connect your wallet. You'll need to sign a verification message."}
              {linkStep === "sign" &&
                "Wallet connected! Sign the verification message and optionally add a nickname."}
              {linkStep === "saving" && "Saving your linked wallet..."}
            </DialogDescription>
          </DialogHeader>

          {linkStep === "connect" && (
            <div className="space-y-3 py-2">
              {hasInjectedWallet ? (
                <Button
                  variant="outline"
                  className="w-full justify-start gap-3 h-12"
                  onClick={handleConnectMetaMask}
                  disabled={connecting}
                >
                  {connecting ? (
                    <Loader2 className="h-5 w-5 animate-spin" />
                  ) : (
                    <Wallet className="h-5 w-5" />
                  )}
                  {connecting
                    ? "Connecting..."
                    : window?.ethereum?.isMetaMask
                      ? "MetaMask"
                      : "Browser Wallet"}
                </Button>
              ) : (
                <div className="text-center py-4 text-muted-foreground">
                  <p className="text-sm">
                    No wallet extension detected. Please install MetaMask or
                    another Web3 wallet.
                  </p>
                  <a
                    href="https://metamask.io/download/"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-sm text-primary underline mt-2 inline-block"
                  >
                    Install MetaMask
                  </a>
                </div>
              )}
            </div>
          )}

          {linkStep === "sign" && externalAddress && (
            <div className="space-y-4 py-2">
              <div className="p-3 bg-muted rounded-md">
                <p className="text-xs text-muted-foreground mb-1">
                  Connected wallet
                </p>
                <p className="font-mono text-sm">{externalAddress}</p>
              </div>
              <div className="space-y-2">
                <Label htmlFor="walletNickname">Nickname (optional)</Label>
                <Input
                  id="walletNickname"
                  placeholder="e.g. My MetaMask"
                  value={nickname}
                  onChange={(e) => setNickname(e.target.value)}
                />
              </div>
              <DialogFooter>
                <Button
                  variant="outline"
                  onClick={() => {
                    setShowLinkDialog(false);
                    setLinkStep("connect");
                    setExternalAddress(null);
                  }}
                >
                  Cancel
                </Button>
                <Button onClick={handleSignAndLink}>
                  Sign & Link Wallet
                </Button>
              </DialogFooter>
            </div>
          )}

          {linkStep === "saving" && (
            <div className="flex items-center justify-center gap-2 py-8">
              <Loader2 className="h-5 w-5 animate-spin" />
              <span>Verifying and saving...</span>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
