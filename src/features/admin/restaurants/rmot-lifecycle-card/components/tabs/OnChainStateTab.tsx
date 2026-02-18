"use client";

import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

interface OnChainStateTabProps {
  rmotContractAddress: string;
}

export default function OnChainStateTab({ rmotContractAddress }: OnChainStateTabProps) {
  // In a real implementation, we would fetch this data based on the contract address
  const onChainData = {
    tokenMetrics: {
      totalSupply: "500,000 RMOT-SNG",
      circulatingSupply: "125,000 RMOT-SNG",
      treasuryBalance: "375,000 RMOT-SNG",
      holders: 48,
    },
    contractState: {
      whitelisting: "Enabled",
      tokenPaused: "No",
      finalizedSupply: "Yes",
      allowedTransfers: "Whitelisted addresses only",
    },
    safeBalances: {
      treasury: "375,000 RMOT-SNG / 25,000 USDC",
      operator: "0 RMOT-SNG / 12,500 USDC",
    },
    governance: {
      requiredSigners: "2 of 3",
      treasurySigners: ["Sunset Grill Owner (0x123a...)", "RMint Protocol (0xb45f...)", "Legal Entity (0x789c...)"],
      operatorSigners: ["Restaurant Manager (0xa1b2...)", "Operations Team (0xc3d4...)"],
    }
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-sm font-medium">Token Metrics</CardTitle>
        </CardHeader>
        <CardContent className="pt-0">
          <dl className="space-y-2 text-sm">
            <div className="flex justify-between">
              <dt className="font-normal text-muted-foreground">Total Supply:</dt>
              <dd className="font-medium text-right">{onChainData.tokenMetrics.totalSupply}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="font-normal text-muted-foreground">Circulating Supply:</dt>
              <dd className="font-medium text-right">{onChainData.tokenMetrics.circulatingSupply}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="font-normal text-muted-foreground">Treasury Balance:</dt>
              <dd className="font-medium text-right">{onChainData.tokenMetrics.treasuryBalance}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="font-normal text-muted-foreground">Holders:</dt>
              <dd className="font-medium text-right">{onChainData.tokenMetrics.holders}</dd>
            </div>
          </dl>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-sm font-medium">Contract State</CardTitle>
        </CardHeader>
        <CardContent className="pt-0">
          <dl className="space-y-2 text-sm">
            <div className="flex justify-between">
              <dt className="font-normal text-muted-foreground">Whitelisting:</dt>
              <dd className="font-medium text-right">{onChainData.contractState.whitelisting}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="font-normal text-muted-foreground">Token Paused:</dt>
              <dd className="font-medium text-right">{onChainData.contractState.tokenPaused}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="font-normal text-muted-foreground">Finalized Supply:</dt>
              <dd className="font-medium text-right">{onChainData.contractState.finalizedSupply}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="font-normal text-muted-foreground">Allowed Transfers:</dt>
              <dd className="font-medium text-right">{onChainData.contractState.allowedTransfers}</dd>
            </div>
          </dl>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-sm font-medium">Safe Balances</CardTitle>
        </CardHeader>
        <CardContent className="pt-0">
          <dl className="space-y-2 text-sm">
            <div className="flex justify-between">
              <dt className="font-normal text-muted-foreground">Treasury Safe:</dt>
              <dd className="font-medium text-right">{onChainData.safeBalances.treasury}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="font-normal text-muted-foreground">Operator Safe:</dt>
              <dd className="font-medium text-right">{onChainData.safeBalances.operator}</dd>
            </div>
          </dl>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-sm font-medium">Governance</CardTitle>
        </CardHeader>
        <CardContent className="pt-0">
          <dl className="space-y-2 text-sm">
            <div className="flex justify-between">
              <dt className="font-normal text-muted-foreground">Required Signers:</dt>
              <dd className="font-medium text-right">{onChainData.governance.requiredSigners}</dd>
            </div>
            <div className="space-y-1 mt-2">
              <p className="font-normal text-muted-foreground">Treasury Signers:</p>
              <ul className="list-disc list-inside text-sm font-medium">
                {onChainData.governance.treasurySigners.map((signer, idx) => (
                  <li key={idx} className="pl-2 text-xs">{signer}</li>
                ))}
              </ul>
            </div>
            <div className="space-y-1 mt-2">
              <p className="font-normal text-muted-foreground">Operator Signers:</p>
              <ul className="list-disc list-inside text-sm font-medium">
                {onChainData.governance.operatorSigners.map((signer, idx) => (
                  <li key={idx} className="pl-2 text-xs">{signer}</li>
                ))}
              </ul>
            </div>
          </dl>
        </CardContent>
      </Card>
    </div>
  );
}
