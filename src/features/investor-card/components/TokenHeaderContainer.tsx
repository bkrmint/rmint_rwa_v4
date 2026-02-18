import { WalletAddress } from '@/components/ui/wallet-address';
import { BodyText } from '@/components/ui/typography';

interface TokenHeaderContainerProps {
  contractAddress: string;
  networkName: string;
  contractIcon?: React.ReactNode;
  networkIcon?: React.ReactNode;
}

export function TokenHeaderContainer({
  contractAddress,
  networkName,
  contractIcon,
  networkIcon,
}: TokenHeaderContainerProps) {
  return (
    <div className="flex items-center justify-between bg-card rounded-lg px-6 py-3 border border-border">
      <div className="flex items-center gap-3">
        {/* Contract icon placeholder */}
        <span className="w-8 h-8 rounded-full bg-muted flex items-center justify-center text-sm text-muted-foreground">
          {contractIcon || <span role="img" aria-label="token">🪙</span>}
        </span>
        <WalletAddress
          address={contractAddress}
          variant="contract"
          showCopy
          className="text-base font-medium"
        />
      </div>
      <div className="flex items-center gap-3">
        {/* Network icon placeholder */}
        <span className="w-8 h-8 rounded-full bg-muted flex items-center justify-center text-sm text-muted-foreground">
          {networkIcon || <span role="img" aria-label="network">⛓️</span>}
        </span>
        <BodyText className="text-base font-medium text-muted-foreground">{networkName}</BodyText>
      </div>
    </div>
  );
} 