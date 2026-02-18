"use client";

import React from 'react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { ExternalLink, Copy, Check } from 'lucide-react';

interface WalletAddressProps {
  address: string;
  truncate?: boolean;
  showCopy?: boolean;
  showExplorer?: boolean;
  variant?: 'wallet' | 'contract' | 'hybrid';
  className?: string;
  explorerUrl?: string;
}

export function WalletAddress({
  address,
  truncate = true,
  showCopy = true,
  showExplorer = false,
  variant = 'wallet',
  className,
  explorerUrl = 'https://polygonscan.com/address/',
}: WalletAddressProps) {
  const [copied, setCopied] = React.useState(false);

  const handleCopy = async () => {
    await navigator.clipboard.writeText(address);
    setCopied(true);
    setTimeout(() => setCopied(false), 1000);
  };

  const handleExplorer = () => {
    window.open(`${explorerUrl}${address}`, '_blank');
  };

  const displayAddress = truncate 
    ? `${address.slice(0, 6)}...${address.slice(-4)}`
    : address;

  const variantStyles = {
    wallet: "text-muted-foreground hover:text-foreground transition-colors",
    contract: "text-foreground font-medium",
    hybrid: "text-foreground font-semibold",
  };

  const buttonStyles = {
    wallet: "h-8 px-2 text-xs",
    contract: "h-8 px-2 text-xs",
    hybrid: "h-8 px-2 text-xs",
  };

  return (
    <div className={cn("flex items-center gap-2", className)}>
      <span className={cn("font-mono", variantStyles[variant])}>
        {displayAddress}
      </span>
      
      <div className="flex items-center gap-1">
        {showCopy && (
          <TooltipProvider>
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  className={cn(
                    "h-6 w-6 relative",
                    buttonStyles[variant],
                    copied && "animate-bounce-subtle"
                  )}
                  onClick={handleCopy}
                >
                  <span className={cn(
                    "absolute inset-0 flex items-center justify-center transition-opacity duration-200",
                    copied ? "opacity-0" : "opacity-100"
                  )}>
                    <Copy className="h-3 w-3" />
                  </span>
                  <span className={cn(
                    "absolute inset-0 flex items-center justify-center transition-opacity duration-200",
                    copied ? "opacity-100" : "opacity-0"
                  )}>
                    <Check className="h-3 w-3 text-green-500" />
                  </span>
                </Button>
              </TooltipTrigger>
              <TooltipContent>
                <p>Copy address</p>
              </TooltipContent>
            </Tooltip>
          </TooltipProvider>
        )}

        {showExplorer && (
          <TooltipProvider>
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  className={cn("h-6 w-6", buttonStyles[variant])}
                  onClick={handleExplorer}
                >
                  <ExternalLink className="h-3 w-3" />
                </Button>
              </TooltipTrigger>
              <TooltipContent>
                <p>View on explorer</p>
              </TooltipContent>
            </Tooltip>
          </TooltipProvider>
        )}
      </div>
    </div>
  );
} 