"use client";

import { useState, useEffect, useCallback } from "react";
import { useCopilotReadable, useCopilotAction } from "@copilotkit/react-core";
import {
  Check,
  Copy,
  ExternalLink,
  Wallet,
  RefreshCw,
  Coins,
} from "lucide-react";
import { toast } from "sonner";
import { useUser, useSmartAccountClient } from "@account-kit/react";
import { useAuth } from "@/hooks/useAuth";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";

function truncateAddress(address: string): string {
  if (address.length <= 12) return address;
  return `${address.slice(0, 6)}...${address.slice(-4)}`;
}

interface TokenBalance {
  symbol: string;
  name: string;
  balance: string;
  contractAddress: string | null;
  decimals: number;
  logo: string | null;
}

export default function AlchemySmartAccount() {
  const [copied, setCopied] = useState(false);
  const [balances, setBalances] = useState<TokenBalance[]>([]);
  const [loadingBalances, setLoadingBalances] = useState(false);
  const [balancesLoaded, setBalancesLoaded] = useState(false);

  const alchemyUser = useUser();
  const { isLoadingClient } = useSmartAccountClient({});
  const { walletAddress: address, authFetch } = useAuth();

  const fetchBalances = useCallback(async () => {
    if (!address) return;
    setLoadingBalances(true);
    try {
      const res = await authFetch(
        `/api/token-balances?address=${encodeURIComponent(address)}`
      );
      if (!res.ok) throw new Error("Failed to fetch balances");
      const data = await res.json();
      setBalances(data.balances || []);
      setBalancesLoaded(true);
    } catch (err) {
      console.error(err);
      toast.error("Failed to fetch token balances");
    } finally {
      setLoadingBalances(false);
    }
  }, [address, authFetch]);

  useEffect(() => {
    if (address && !balancesLoaded) {
      fetchBalances();
    }
  }, [address, balancesLoaded, fetchBalances]);

  useCopilotReadable({
    description: "Smart account wallet showing token balances on Base Sepolia. Includes ETH and ERC-20 token holdings.",
    value: {
      address: address || null,
      isDeployed: !!address,
      network: "Sepolia",
      balances: balances.map(t => ({ symbol: t.symbol, name: t.name, balance: t.balance })),
      tokenCount: balances.length,
    },
  }, [address, balances]);

  useCopilotAction({
    name: "refreshBalances",
    description: "Refresh the smart account token balances from the blockchain.",
    handler: async () => {
      if (!address) return "No smart account address available. The account may not be deployed yet.";
      await fetchBalances();
      return "Token balances refreshed.";
    },
  }, [address, fetchBalances]);

  useCopilotAction({
    name: "copyWalletAddress",
    description: "Copy the smart account wallet address to the clipboard.",
    handler: () => {
      if (!address) return "No smart account address available.";
      navigator.clipboard.writeText(address);
      toast.success("Address copied to clipboard");
      return `Copied address ${address} to clipboard.`;
    },
  }, [address]);

  const handleCopyAddress = () => {
    if (!address) return;
    navigator.clipboard.writeText(address);
    setCopied(true);
    toast.success("Address copied to clipboard");
    setTimeout(() => setCopied(false), 2000);
  };

  const network = "Sepolia";
  const explorerBase = "https://sepolia.etherscan.io";

  const features = [
    "Seamless Logins & Signers (Managed under 'Signers' tab)",
    "Gas Sponsorship by RMINT (Subject to network & action policy)",
    "Enhanced Security Features",
  ];

  if (isLoadingClient) {
    return (
      <div className="w-full max-w-4xl mx-auto py-6 space-y-6">
        <Skeleton className="h-8 w-64" />
        <Skeleton className="h-40 w-full" />
        <Skeleton className="h-32 w-full" />
        <Skeleton className="h-32 w-full" />
      </div>
    );
  }

  if (!address) {
    return (
      <div className="w-full max-w-4xl mx-auto py-6">
        <div className="space-y-6">
          <h1 className="text-2xl font-bold tracking-tight">
            My RMINT Smart Account
          </h1>
          <Card className="shadow-sm border-border">
            <CardContent className="pt-6">
              <div className="flex flex-col items-center gap-4 py-8 text-center">
                <Wallet className="h-12 w-12 text-muted-foreground" />
                <div>
                  <h3 className="text-lg font-semibold">
                    Smart Account Not Deployed
                  </h3>
                  <p className="text-sm text-muted-foreground mt-1">
                    Your ERC-4337 smart account will be created automatically
                    when you complete your first transaction on the RMINT
                    platform.
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full max-w-4xl mx-auto py-6">
      <div className="space-y-6">
        <h1 className="text-2xl font-bold tracking-tight">
          My RMINT Smart Account
        </h1>
        <p className="text-sm text-muted-foreground">
          This is your secure, on-chain smart account for RMINT platform
          interactions on{" "}
          <span className="font-semibold">{network}</span>. Powered by Alchemy
          Account Kit.
        </p>

        {/* Account Details */}
        <Card className="shadow-sm border-border">
          <CardHeader className="pb-3">
            <CardTitle className="text-xl">
              Your Smart Account Details (on {network})
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-4">
                <div>
                  <span className="text-sm text-muted-foreground">
                    Account Type:
                  </span>
                  <span className="ml-2 font-medium">
                    ERC-4337 Smart Account
                  </span>
                </div>
                <div>
                  <span className="text-sm text-muted-foreground">
                    Address:
                  </span>
                  <span className="ml-2 font-mono font-medium">
                    {truncateAddress(address)}
                  </span>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={handleCopyAddress}
                    className="h-8 w-8 p-0 ml-2"
                  >
                    {copied ? (
                      <Check className="h-4 w-4" />
                    ) : (
                      <Copy className="h-4 w-4" />
                    )}
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="h-8 w-8 p-0"
                    asChild
                  >
                    <a
                      href={`${explorerBase}/address/${address}`}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      <ExternalLink className="h-4 w-4" />
                    </a>
                  </Button>
                </div>
                <div>
                  <span className="text-sm text-muted-foreground">
                    Status on {network}:
                  </span>
                  <Badge className="ml-2 bg-success/10 text-success border-success/20">
                    Deployed & Active
                  </Badge>
                </div>
                <div>
                  <span className="text-sm text-muted-foreground">
                    Network:
                  </span>
                  <span className="ml-2 font-medium">{network}</span>
                </div>
                {alchemyUser?.email && (
                  <div>
                    <span className="text-sm text-muted-foreground">
                      Owner:
                    </span>
                    <span className="ml-2 font-medium">
                      {alchemyUser.email}
                    </span>
                  </div>
                )}
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Features */}
        <Card className="shadow-sm border-border">
          <CardHeader className="pb-3">
            <CardTitle className="text-xl">
              Key Features (Enabled by Smart Account Design)
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="space-y-2">
              {features.map((feature, idx) => (
                <li key={idx} className="flex items-start gap-2">
                  <Check className="h-5 w-5 text-success flex-shrink-0 mt-0.5" />
                  <span>{feature}</span>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>

        {/* Token Balances */}
        <Card className="shadow-sm border-border">
          <CardHeader className="pb-3 flex flex-row items-center justify-between">
            <CardTitle className="text-xl">
              Current Balances (on {network})
            </CardTitle>
            <Button
              variant="ghost"
              size="sm"
              onClick={fetchBalances}
              disabled={loadingBalances}
            >
              <RefreshCw
                className={`h-4 w-4 ${loadingBalances ? "animate-spin" : ""}`}
              />
            </Button>
          </CardHeader>
          <CardContent>
            {loadingBalances && !balancesLoaded ? (
              <div className="space-y-3">
                {[1, 2, 3].map((i) => (
                  <Skeleton key={i} className="h-14 w-full" />
                ))}
              </div>
            ) : balances.length > 0 ? (
              <div className="space-y-2">
                {balances.map((token, idx) => (
                  <div
                    key={token.contractAddress || idx}
                    className="flex items-center justify-between p-3 rounded-lg border bg-card hover:bg-muted/50 transition-colors"
                  >
                    <div className="flex items-center gap-3">
                      {token.logo ? (
                        <img
                          src={token.logo}
                          alt={token.symbol}
                          className="h-8 w-8 rounded-full"
                        />
                      ) : (
                        <div className="h-8 w-8 rounded-full bg-muted flex items-center justify-center">
                          <Coins className="h-4 w-4 text-muted-foreground" />
                        </div>
                      )}
                      <div>
                        <p className="font-medium">{token.symbol}</p>
                        <p className="text-xs text-muted-foreground">
                          {token.name}
                        </p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="font-mono font-medium">{token.balance}</p>
                      {token.contractAddress && (
                        <a
                          href={`${explorerBase}/token/${token.contractAddress}?a=${address}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-xs text-primary hover:underline flex items-center gap-1 justify-end"
                        >
                          View <ExternalLink className="h-3 w-3" />
                        </a>
                      )}
                    </div>
                  </div>
                ))}

                <div className="pt-2 flex gap-3">
                  <a
                    href={`${explorerBase}/address/${address}#tokentxns`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-sm text-primary underline flex items-center gap-1"
                  >
                    View all on Etherscan
                    <ExternalLink className="h-3 w-3" />
                  </a>
                  <a
                    href="https://www.alchemy.com/faucets/ethereum-sepolia"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-sm text-muted-foreground hover:text-primary underline flex items-center gap-1"
                  >
                    Get Sepolia ETH (Faucet)
                    <ExternalLink className="h-3 w-3" />
                  </a>
                </div>
              </div>
            ) : (
              <div className="flex flex-col items-center gap-3 py-6 text-center text-muted-foreground">
                <Wallet className="h-8 w-8" />
                <p className="text-sm">
                  No token balances found. Use the Sepolia faucet to get test
                  ETH.
                </p>
                <div className="flex gap-3">
                  <a
                    href={`${explorerBase}/address/${address}#tokentxns`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-sm text-primary underline flex items-center gap-1"
                  >
                    View on Etherscan
                    <ExternalLink className="h-3 w-3" />
                  </a>
                  <a
                    href="https://www.alchemy.com/faucets/ethereum-sepolia"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-sm text-primary underline flex items-center gap-1"
                  >
                    Get Sepolia ETH
                    <ExternalLink className="h-3 w-3" />
                  </a>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
