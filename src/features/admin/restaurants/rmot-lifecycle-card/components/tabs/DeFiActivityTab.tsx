"use client";

import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  BarChart,
  TrendingUp,
  DollarSign,
  ArrowUpRight,
} from "lucide-react";

interface DeFiActivityTabProps {
  rmotContractAddress: string;
}

export default function DeFiActivityTab({ rmotContractAddress }: DeFiActivityTabProps) {
  // In a real implementation, we would fetch this data based on the contract address
  const defiData = {
    tokenPrice: {
      current: "$2.50",
      change: "+5.2%",
      isPositive: true,
      initialPrice: "$2.00",
    },
    liquidity: {
      total: "$312,500",
      primaryPool: "RMOT-SNG/USDC",
      poolAddress: "0xabc123...",
      totalValueLocked: "$312,500",
    },
    volume: {
      last24h: "$12,450",
      last7d: "$54,780",
      allTime: "$145,230",
      trend: "increasing",
    },
    transactions: {
      last24h: 48,
      uniqueWallets: 29,
      averageSize: "$259.38",
    }
  };

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium flex items-center gap-2">
              <DollarSign className="h-4 w-4" />
              Token Price
            </CardTitle>
          </CardHeader>
          <CardContent className="pt-0">
            <div className="flex items-end justify-between">
              <div>
                <p className="text-2xl font-bold">{defiData.tokenPrice.current}</p>
                <p className="text-sm text-muted-foreground">Initial: {defiData.tokenPrice.initialPrice}</p>
              </div>
              <div className={`flex items-center ${defiData.tokenPrice.isPositive ? 'text-green-500' : 'text-red-500'}`}>
                <span className="text-sm font-medium">{defiData.tokenPrice.change}</span>
                {defiData.tokenPrice.isPositive ? (
                  <ArrowUpRight className="h-4 w-4 ml-1" />
                ) : (
                  <ArrowUpRight className="h-4 w-4 ml-1 transform rotate-90" />
                )}
              </div>
            </div>
            
            <div className="mt-4 h-16 bg-muted/30 rounded-md flex items-center justify-center">
              <span className="text-xs text-muted-foreground">Price chart placeholder</span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium flex items-center gap-2">
              <BarChart className="h-4 w-4" />
              Liquidity
            </CardTitle>
          </CardHeader>
          <CardContent className="pt-0">
            <p className="text-2xl font-bold">{defiData.liquidity.total}</p>
            <p className="text-sm text-muted-foreground">TVL in {defiData.liquidity.primaryPool}</p>
            
            <div className="mt-4 space-y-2">
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Pool Address</span>
                <a 
                  href={`https://polygonscan.com/address/${defiData.liquidity.poolAddress}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-primary hover:underline"
                >
                  {defiData.liquidity.poolAddress}
                </a>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium flex items-center gap-2">
              <TrendingUp className="h-4 w-4" />
              Volume
            </CardTitle>
          </CardHeader>
          <CardContent className="pt-0">
            <dl className="space-y-2 text-sm">
              <div className="flex justify-between">
                <dt className="font-normal text-muted-foreground">Last 24h:</dt>
                <dd className="font-medium text-right">{defiData.volume.last24h}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="font-normal text-muted-foreground">Last 7 days:</dt>
                <dd className="font-medium text-right">{defiData.volume.last7d}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="font-normal text-muted-foreground">All time:</dt>
                <dd className="font-medium text-right">{defiData.volume.allTime}</dd>
              </div>
            </dl>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium flex items-center gap-2">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="h-4 w-4"
              >
                <path d="M16 2v5h5" />
                <path d="M21 6v14a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h11" />
                <path d="m12 12 4 4" />
                <path d="m9 12 7 0" />
                <path d="m9 8 3 0" />
                <path d="m9 16 3 0" />
              </svg>
              Transactions
            </CardTitle>
          </CardHeader>
          <CardContent className="pt-0">
            <dl className="space-y-2 text-sm">
              <div className="flex justify-between">
                <dt className="font-normal text-muted-foreground">Last 24h:</dt>
                <dd className="font-medium text-right">{defiData.transactions.last24h}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="font-normal text-muted-foreground">Unique wallets:</dt>
                <dd className="font-medium text-right">{defiData.transactions.uniqueWallets}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="font-normal text-muted-foreground">Average size:</dt>
                <dd className="font-medium text-right">{defiData.transactions.averageSize}</dd>
              </div>
            </dl>
          </CardContent>
        </Card>
      </div>

      <div className="text-center text-sm text-muted-foreground">
        <p className="py-2">
          Data provided by RMOT Protocol DeFi Analytics Engine. Last updated: {new Date().toLocaleString()}
        </p>
      </div>
    </div>
  );
}
