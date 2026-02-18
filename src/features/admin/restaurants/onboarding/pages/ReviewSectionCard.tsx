"use client";

import React from 'react';
import Link from 'next/link';
import { format } from 'date-fns';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ArrowLeft, CheckCircle } from 'lucide-react';
// import { Checkbox } from '@/components/ui/checkbox';
import { Label } from '@/components/ui/label';
import { cn } from '@/lib/utils';

// Types for the data we need to display
export interface RestaurantDetails {
  legalEntityName: string;
  displayName: string;
  zipCode: string;
  seqNo?: string;
  onChainId?: string;
  totalRmotSupply: number;
  rmotSymbol: string;
  regLockup?: number;
}

export interface TreasurySafeDetails {
  minSignatures: number;
  treasurySafe: string;
  operatorSafe: string;
  restaurantLegalEntity: string;
}

export interface TokenSaleConfig {
  initialPrice: number;
  tokenForSale: number;
  startDate: Date;
  endDate: Date;
  minInvestment?: number;
  maxInvestment?: number;
  fundsRecipient: string;
  whitelisting: string;
}

export interface ReviewSectionProps {
  restaurantDetails: RestaurantDetails;
  treasurySafeDetails: TreasurySafeDetails;
  tokenSaleConfig: TokenSaleConfig;
  onDeploy: () => void;
}

// Helper function to add suffix to day
const addSuffixToDay = (day: number): string => {
  if (day > 3 && day < 21) return `${day}th`;
  switch (day % 10) {
    case 1: return `${day}st`;
    case 2: return `${day}nd`;
    case 3: return `${day}rd`;
    default: return `${day}th`;
  }
};

// Format date to "MMM DDst, YYYY" format
const formatDate = (date: Date): string => {
  return `${format(date, "MMM")} ${addSuffixToDay(date.getDate())}, ${format(date, "yyyy")}`;
};

export const ReviewSectionCard: React.FC<ReviewSectionProps> = ({
  restaurantDetails,
  treasurySafeDetails,
  tokenSaleConfig,
  onDeploy
}) => {
  const [confirmations, setConfirmations] = React.useState({
    details: false,
    config: false,
    regulations: false
  });

  const allConfirmed = Object.values(confirmations).every(value => value === true);

  return (
    <div className="container mx-auto py-6 max-w-5xl">
      <div className="mb-8">
        <h1 className="text-3xl font-bold tracking-tight">
          Review & confirm restaurant tokenization setup
        </h1>
        <p className="text-sm text-muted-foreground mt-1">Review Draft</p>
        <p className="text-muted-foreground mt-4">
          Please review the configuration details carefully before deployment. Once deployed, certain parameters cannot be modified.
        </p>
      </div>

      <div className="space-y-8">
        {/* Section 1: Review Restaurant Details */}
        <Card>
          <CardHeader className="bg-muted flex flex-row items-center justify-between">
            <CardTitle className="text-lg font-medium">
              Section 1: Restaurant & RMOT core details
            </CardTitle>
            <Link href="/admin/restaurants/onboard/step1" className="text-sm text-primary hover:underline">
              Edit
            </Link>
          </CardHeader>
          <CardContent className="pt-6">
            <dl className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <dt className="text-sm font-medium text-muted-foreground">Legal Entity Name:</dt>
                <dd className="mt-1 text-sm">{restaurantDetails.legalEntityName}</dd>
              </div>
              <div>
                <dt className="text-sm font-medium text-muted-foreground">Display Name:</dt>
                <dd className="mt-1 text-sm">{restaurantDetails.displayName}</dd>
              </div>
              <div>
                <dt className="text-sm font-medium text-muted-foreground">Zip Code:</dt>
                <dd className="mt-1 text-sm">{restaurantDetails.zipCode}</dd>
              </div>
              {restaurantDetails.onChainId && (
                <div>
                  <dt className="text-sm font-medium text-muted-foreground">On-Chain ID:</dt>
                  <dd className="mt-1 text-sm">{restaurantDetails.onChainId}</dd>
                </div>
              )}
              <div>
                <dt className="text-sm font-medium text-muted-foreground">Total RMOT Supply:</dt>
                <dd className="mt-1 text-sm">{restaurantDetails.totalRmotSupply.toLocaleString()}</dd>
              </div>
              <div>
                <dt className="text-sm font-medium text-muted-foreground">RMOT Symbol:</dt>
                <dd className="mt-1 text-sm">{restaurantDetails.rmotSymbol}</dd>
              </div>
              {restaurantDetails.regLockup && (
                <div>
                  <dt className="text-sm font-medium text-muted-foreground">Reg. Lock-up Period:</dt>
                  <dd className="mt-1 text-sm">{restaurantDetails.regLockup} months</dd>
                </div>
              )}
            </dl>
          </CardContent>
        </Card>

        {/* Section 2: Review Treasury Safe */}
        <Card>
          <CardHeader className="bg-muted flex flex-row items-center justify-between">
            <CardTitle className="text-lg font-medium">
              Section 2: Restaurant treasury safe
            </CardTitle>
            <Link href="/admin/restaurants/onboard/step1" className="text-sm text-primary hover:underline">
              Edit
            </Link>
          </CardHeader>
          <CardContent className="pt-6">
            <dl className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <dt className="text-sm font-medium text-muted-foreground">Min. Signatures Required:</dt>
                <dd className="mt-1 text-sm">{treasurySafeDetails.minSignatures}</dd>
              </div>
              <div>
                <dt className="text-sm font-medium text-muted-foreground">Treasury Safe:</dt>
                <dd className="mt-1 text-sm font-mono">{treasurySafeDetails.treasurySafe}</dd>
              </div>
              <div>
                <dt className="text-sm font-medium text-muted-foreground">Operator Safe:</dt>
                <dd className="mt-1 text-sm font-mono">{treasurySafeDetails.operatorSafe}</dd>
              </div>
              <div>
                <dt className="text-sm font-medium text-muted-foreground">Restaurant Legal Entity:</dt>
                <dd className="mt-1 text-sm font-mono">{treasurySafeDetails.restaurantLegalEntity}</dd>
              </div>
            </dl>
          </CardContent>
        </Card>

        {/* Section 3: Review Token Sale Config */}
        <Card>
          <CardHeader className="bg-muted flex flex-row items-center justify-between">
            <CardTitle className="text-lg font-medium">
              Section 3: Token sale configuration
            </CardTitle>
            <Link href="/admin/restaurants/onboard/step1" className="text-sm text-primary hover:underline">
              Edit
            </Link>
          </CardHeader>
          <CardContent className="pt-6">
            <dl className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <dt className="text-sm font-medium text-muted-foreground">Initial Price per RMOT:</dt>
                <dd className="mt-1 text-sm">${tokenSaleConfig.initialPrice.toLocaleString()}</dd>
              </div>
              <div>
                <dt className="text-sm font-medium text-muted-foreground">RMOTs For Sale:</dt>
                <dd className="mt-1 text-sm">{tokenSaleConfig.tokenForSale.toLocaleString()}</dd>
              </div>
              <div>
                <dt className="text-sm font-medium text-muted-foreground">Sale Period:</dt>
                <dd className="mt-1 text-sm">
                  {formatDate(tokenSaleConfig.startDate)} to {formatDate(tokenSaleConfig.endDate)}
                </dd>
              </div>
              <div>
                <dt className="text-sm font-medium text-muted-foreground">Investment Range:</dt>
                <dd className="mt-1 text-sm">
                  ${tokenSaleConfig.minInvestment?.toLocaleString() || 0} - ${tokenSaleConfig.maxInvestment?.toLocaleString() || 'No limit'}
                </dd>
              </div>
              <div>
                <dt className="text-sm font-medium text-muted-foreground">Funds Recipient:</dt>
                <dd className="mt-1 text-sm font-mono">{tokenSaleConfig.fundsRecipient}</dd>
              </div>
              <div>
                <dt className="text-sm font-medium text-muted-foreground">Whitelisting:</dt>
                <dd className="mt-1 text-sm">{tokenSaleConfig.whitelisting}</dd>
              </div>
            </dl>
          </CardContent>
        </Card>

        {/* Deployment Confirmation */}
        <Card>
          <CardHeader className="bg-muted">
            <CardTitle className="text-lg font-medium">
              Confirmation & deployment
            </CardTitle>
          </CardHeader>
          <CardContent className="pt-6 space-y-4">
            <div className="space-y-4">
              <div className="flex items-start space-x-2">
                <input
                  type="checkbox"
                  id="confirm1"
                  checked={confirmations.details}
                  onChange={(e) => 
                    setConfirmations(prev => ({ ...prev, details: e.target.checked }))
                  }
                  className="mt-1"
                />
                <Label htmlFor="confirm1" className="text-sm leading-tight">
                  I confirm that all restaurant details are accurate and have been verified with the restaurant owner.
                </Label>
              </div>
              <div className="flex items-start space-x-2">
                <input
                  type="checkbox"
                  id="confirm2"
                  checked={confirmations.config}
                  onChange={(e) => 
                    setConfirmations(prev => ({ ...prev, config: e.target.checked }))
                  }
                  className="mt-1"
                />
                <Label htmlFor="confirm2" className="text-sm leading-tight">
                  I understand that the token supply and treasury safe configuration cannot be modified after deployment.
                </Label>
              </div>
              <div className="flex items-start space-x-2">
                <input
                  type="checkbox"
                  id="confirm3"
                  checked={confirmations.regulations}
                  onChange={(e) => 
                    setConfirmations(prev => ({ ...prev, regulations: e.target.checked }))
                  }
                  className="mt-1"
                />
                <Label htmlFor="confirm3" className="text-sm leading-tight">
                  I confirm that the token sale parameters are correct and comply with all applicable regulations.
                </Label>
              </div>
            </div>

            <div className="p-4 bg-primary/5 border border-primary/10 rounded-md">
              <h3 className="text-sm font-medium text-primary">Deployment will perform the following actions:</h3>
              <ul className="mt-2 space-y-1 text-sm text-primary/80">
                <li>• Create new restaurant profile in RMINT database</li>
                <li>• Deploy RMOT ERC-20 token contract</li>
                <li>• Initialize restaurant treasury multi-sig safe</li>
                <li>• Mint initial RMOT token supply</li>
                <li>• Configure initial token sale parameters</li>
              </ul>
            </div>
          </CardContent>
        </Card>

        {/* Form Actions */}
        <div className="flex items-center justify-between border-t pt-6">
          <Button variant="outline" type="button" asChild>
            <Link href="/admin/restaurants/onboard/step1">
              <ArrowLeft className="mr-2 h-4 w-4" />
              Back to Edit Form
            </Link>
          </Button>
          
          <Button 
            type="button" 
            onClick={onDeploy}
            disabled={!allConfirmed}
            className={cn(
              "bg-primary hover:bg-primary/90",
              !allConfirmed && "opacity-50 cursor-not-allowed"
            )}
          >
            <CheckCircle className="mr-2 h-4 w-4" />
            Deploy Restaurant Tokenization
          </Button>
        </div>
      </div>
    </div>
  );
};

export default ReviewSectionCard;
