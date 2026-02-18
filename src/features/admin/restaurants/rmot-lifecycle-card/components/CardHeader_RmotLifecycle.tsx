"use client";

import { FileText } from "lucide-react";
import Image from "next/image";

interface CardHeader_RmotLifecycleProps {
  rmotSymbol: string;
  contractAddress: string;
  restaurantName: string;
  onChainId: string;
  currentStage: string;
  lastSignificantEvent: string;
}

export default function CardHeader_RmotLifecycle({
  rmotSymbol,
  contractAddress,
  restaurantName,
  onChainId,
  currentStage,
  lastSignificantEvent,
}: CardHeader_RmotLifecycleProps) {
  // Create a shortened version of the contract address
  const shortenedAddress = `${contractAddress.slice(0, 6)}...${contractAddress.slice(-4)}`;
  
  return (
    <div className="flex items-center justify-between w-full p-6 border-b border-border/40">
      <div className="flex items-start gap-3">
        <div className="flex items-center justify-center h-10 w-10 rounded-md bg-muted">
          <FileText className="h-6 w-6 text-primary" />
        </div>
        
        <div className="flex flex-col">
          <div className="flex items-center gap-2">
            <h2 className="text-lg font-semibold">{rmotSymbol}</h2>
            <span className="text-sm text-muted-foreground">({shortenedAddress})</span>
          </div>
          
          <div className="flex flex-col">
            <p className="text-sm font-medium">Restaurant: {restaurantName}</p>
            <p className="text-xs text-muted-foreground">
              (On-Chain ID: {onChainId})
            </p>
          </div>
        </div>
      </div>
      
      <div className="flex items-center justify-end space-x-4">
        <div className="flex flex-col items-end">
          <p className="text-sm font-medium">Current stage: {currentStage}</p>
          <p className="text-xs text-muted-foreground">
            Last significant event: {lastSignificantEvent}
          </p>
        </div>
        
        <div className="flex items-center justify-center h-8 w-8">
          <Image
            src="/assets/icons/polygon.svg"
            alt="Polygon"
            width={24}
            height={24}
          />
        </div>
      </div>
    </div>
  );
}
