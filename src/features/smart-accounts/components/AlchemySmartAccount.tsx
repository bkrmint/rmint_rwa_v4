"use client";

import { useState } from "react";
import { Check, Copy, ExternalLink } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

// Mock data for the Alchemy Smart Account
const mockAlchemySmartAccount = {
  address: "0xInvestorJaneSA...789",
  fullAddress: "0xInvestorJaneSmartAccount7890123456789",
  type: "ERC-4337 Smart Account",
  status: "Deployed & Active",
  network: "Polygon",
  provisionedDate: "Feb 15, 2025",
  features: [
    "Seamless Logins & Signers (Managed under 'Signers' tab)",
    "Gas Sponsorship by RMINT (Subject to network & action policy)",
    "Enhanced Security Features",
  ],
  balances: [
    {
      token: "RMOT-SNG",
      balance: "1,000.00",
      usdValue: "$1,250.00",
      action: "View Hldg",
    },
    {
      token: "RMUSD",
      balance: "250.75",
      usdValue: "$250.75",
      action: "Manage RMUSD",
    },
  ],
};

export default function AlchemySmartAccount() {
  const [copied, setCopied] = useState(false);

  const handleCopyAddress = () => {
    navigator.clipboard.writeText(mockAlchemySmartAccount.fullAddress);
    setCopied(true);
    toast.success("Address copied to clipboard");
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="w-full max-w-4xl mx-auto py-6">
      <div className="space-y-6">
        <h1 className="text-2xl font-bold tracking-tight">My RMINT Smart Account</h1>
        <p className="text-sm text-muted-foreground">
          This is your secure, on-chain smart account for RMINT platform interactions on the <span className="font-semibold">currently selected network</span>. Powered by Alchemy Account Kit.
        </p>

        {/* Smart Account Details Section */}
        <Card className="shadow-sm border-border">
          <CardHeader className="pb-3">
            <CardTitle className="text-xl">Your Smart Account Details (on Polygon):</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <div>
                  <span className="text-sm text-muted-foreground">Account Type:</span>
                  <span className="ml-2 font-medium">{mockAlchemySmartAccount.type}</span>
                </div>
                <div>
                  <span className="text-sm text-muted-foreground">Address:</span>
                  <span className="ml-2 font-mono font-medium">{mockAlchemySmartAccount.address}</span>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={handleCopyAddress}
                    className="h-8 w-8 p-0 ml-2"
                  >
                    {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="h-8 w-8 p-0"
                    asChild
                  >
                    <a href={`https://polygonscan.com/address/${mockAlchemySmartAccount.fullAddress}`} target="_blank" rel="noopener noreferrer">
                      <ExternalLink className="h-4 w-4" />
                    </a>
                  </Button>
                </div>
                <div>
                  <span className="text-sm text-muted-foreground">Status on Polygon:</span>
                  <Badge className="ml-2 bg-success/10 text-success border-success/20">{mockAlchemySmartAccount.status}</Badge>
                </div>
                <div>
                  <span className="text-sm text-muted-foreground">Date Activated (Polygon):</span>
                  <span className="ml-2 font-medium">{mockAlchemySmartAccount.provisionedDate}</span>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Key Features Section */}
        <Card className="shadow-sm border-border">
          <CardHeader className="pb-3">
            <CardTitle className="text-xl">Key Features (Network Agnostic, Enabled by Smart Account Design):</CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="space-y-2">
              {mockAlchemySmartAccount.features.map((feature, idx) => (
                <li key={idx} className="flex items-start gap-2">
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
            <CardTitle className="text-xl">Current Balances (on Polygon for Smart Account 0x...789):</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="min-w-full text-sm">
                <thead>
                  <tr className="border-b">
                    <th className="text-left py-2 px-4 font-semibold">TOKEN</th>
                    <th className="text-left py-2 px-4 font-semibold">BALANCE</th>
                    <th className="text-left py-2 px-4 font-semibold">USD VALUE (Est.)</th>
                    <th className="text-left py-2 px-4 font-semibold">ACTIONS</th>
                  </tr>
                </thead>
                <tbody>
                  {mockAlchemySmartAccount.balances.map((item, idx) => (
                    <tr key={idx} className="border-b last:border-0">
                      <td className="py-2 px-4 font-medium">{item.token}</td>
                      <td className="py-2 px-4">{item.balance}</td>
                      <td className="py-2 px-4 text-success">{item.usdValue}</td>
                      <td className="py-2 px-4">
                        <Button variant={item.action === "Manage RMUSD" ? "default" : "outline"} size="sm">
                          {item.action}
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
} 