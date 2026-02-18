import { WalletAddress } from '@/components/ui/wallet-address';
import { BodyText, H3 } from '@/components/ui/typography';

interface PortfolioHeaderContainerProps {
  walletAddress: string;
  networkName: string;
  portfolioValue?: string;
  totalInvestments?: number;
  walletIcon?: React.ReactNode;
  networkIcon?: React.ReactNode;
}

export function PortfolioHeaderContainer({
  walletAddress,
  networkName,
  portfolioValue = "$0",
  totalInvestments = 0,
  walletIcon,
  networkIcon,
}: PortfolioHeaderContainerProps) {
  return (
    <div className="flex flex-col gap-4 bg-card rounded-lg px-6 py-4 border border-border shadow-sm">
      {/* Header row with wallet and network */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          {/* Wallet icon placeholder */}
          <span className="w-8 h-8 rounded-full bg-muted flex items-center justify-center text-sm text-muted-foreground">
            {walletIcon || <span role="img" aria-label="wallet">👛</span>}
          </span>
          <WalletAddress
            address={walletAddress}
            variant="wallet"
            showCopy
            className="text-base font-medium"
          />
        </div>
        <div className="flex items-center gap-2">
          {/* Network icon placeholder */}
          <span className="w-8 h-8 rounded-full bg-muted flex items-center justify-center text-sm text-muted-foreground">
            {networkIcon || <span role="img" aria-label="network">⛓️</span>}
          </span>
          <BodyText className="text-sm font-medium">{networkName}</BodyText>
        </div>
      </div>
      
      {/* Portfolio summary */}
      <div className="flex items-center justify-between pt-4 border-t border-border/50">
        <div>
          <BodyText className="text-sm text-muted-foreground mb-1">Portfolio Value</BodyText>
          <H3 className="text-2xl font-bold tracking-tight">{portfolioValue}</H3>
        </div>
        <div className="text-right">
          <BodyText className="text-sm text-muted-foreground mb-1">Total Investments</BodyText>
          <H3 className="text-xl font-semibold tracking-tight">{totalInvestments}</H3>
        </div>
      </div>
    </div>
  );
} 