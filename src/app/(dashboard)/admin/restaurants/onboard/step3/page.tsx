"use client";

// Skip static generation for this page
export const dynamic = "force-dynamic";

import { useEffect, useRef, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { CheckCircle, ExternalLink, Loader2 } from 'lucide-react';
import Link from 'next/link';

export default function TokenizationSuccessPage() {
  const mockDeployedData = {
    restaurantName: 'La Pizzeria Divina',
    restaurantId: 'REST-33131-05',
    location: 'New York, NY',
    deploymentDate: new Date().toLocaleDateString(),
    deploymentTime: new Date().toLocaleTimeString(),
    tokenAddress: '0x1234567890abcdef1234567890abcdef12345678',
    safeAddress: '0xabcdef1234567890abcdef1234567890abcdef12',
    initialSaleId: 'SALE-33131-05-01',
    deploymentTxHash: '0x8976543210fedcba8976543210fedcba89765432',
  };

  const [financeProvisioned, setFinanceProvisioned] = useState(false);
  const [financeRestaurantId, setFinanceRestaurantId] = useState<string | null>(null);
  const [provisionError, setProvisionError] = useState<string | null>(null);
  const provisioned = useRef(false);

  useEffect(() => {
    if (provisioned.current) return;
    provisioned.current = true;

    fetch('/api/restaurants', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: mockDeployedData.restaurantName,
        location: mockDeployedData.location,
        onChainAddress: mockDeployedData.tokenAddress,
      }),
    })
      .then((res) => res.json())
      .then((data) => {
        if (data.restaurant?.id) {
          setFinanceRestaurantId(data.restaurant.id);
          setFinanceProvisioned(true);
        } else {
          setProvisionError('Finance provisioning returned an unexpected response.');
        }
      })
      .catch(() => setProvisionError('Finance module provisioning failed. You can provision it manually from the restaurant hub.'));
  }, []);

  return (
    <div className="container mx-auto py-6 max-w-5xl">
      <div className="mb-8 text-center">
        <div className="flex justify-center mb-4">
          <div className="h-16 w-16 rounded-full bg-green-100 flex items-center justify-center">
            <CheckCircle className="h-8 w-8 text-green-600" />
          </div>
        </div>
        <h1 className="text-3xl font-bold tracking-tight text-green-700">
          RESTAURANT TOKENIZATION COMPLETED
        </h1>
        <p className="text-lg text-gray-600 mt-2">
          The restaurant has been successfully tokenized and is ready for operation.
        </p>
      </div>

      {/* Finance provisioning status */}
      <Card className="mb-6 border-purple-200 bg-purple-50">
        <CardContent className="pt-4 pb-4">
          <div className="flex items-center gap-3">
            {financeProvisioned ? (
              <CheckCircle className="h-5 w-5 text-purple-600 shrink-0" />
            ) : provisionError ? (
              <span className="text-yellow-500 text-lg shrink-0">⚠</span>
            ) : (
              <Loader2 className="h-5 w-5 text-purple-400 animate-spin shrink-0" />
            )}
            <div>
              <p className="text-sm font-medium text-purple-900">
                {financeProvisioned
                  ? 'Finance module provisioned'
                  : provisionError
                  ? 'Finance module provisioning skipped'
                  : 'Provisioning finance module…'}
              </p>
              {financeProvisioned && (
                <p className="text-xs text-purple-600 mt-0.5">
                  Chart of accounts, budget lines, and ledger ready.
                </p>
              )}
              {provisionError && (
                <p className="text-xs text-yellow-700 mt-0.5">{provisionError}</p>
              )}
            </div>
          </div>
        </CardContent>
      </Card>

      <Card className="mb-8 border-green-200 bg-green-50">
        <CardContent className="pt-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <h3 className="font-medium mb-2">Restaurant Details</h3>
              <div className="space-y-2">
                <div>
                  <p className="text-sm text-gray-500">Restaurant Name</p>
                  <p className="font-medium">{mockDeployedData.restaurantName}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-500">Restaurant ID</p>
                  <p className="font-medium">{mockDeployedData.restaurantId}</p>
                </div>
              </div>
            </div>
            
            <div>
              <h3 className="font-medium mb-2">Deployment Information</h3>
              <div className="space-y-2">
                <div>
                  <p className="text-sm text-gray-500">Deployment Date & Time</p>
                  <p className="font-medium">{mockDeployedData.deploymentDate} at {mockDeployedData.deploymentTime}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-500">Deployment Transaction</p>
                  <div className="flex items-center space-x-1">
                    <p className="font-mono text-sm truncate">{mockDeployedData.deploymentTxHash}</p>
                    <a href="#" className="text-blue-600 hover:text-blue-800">
                      <ExternalLink className="h-3 w-3" />
                    </a>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="space-y-6">
        <h2 className="text-xl font-semibold">Deployed Contracts & Resources</h2>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <Card>
            <CardContent className="pt-6">
              <h3 className="font-medium mb-3">RMOT Token Contract</h3>
              <div className="space-y-2">
                <div>
                  <p className="text-sm text-gray-500">Contract Address</p>
                  <div className="flex items-center space-x-1">
                    <p className="font-mono text-sm truncate">{mockDeployedData.tokenAddress}</p>
                    <a href="#" className="text-blue-600 hover:text-blue-800">
                      <ExternalLink className="h-3 w-3" />
                    </a>
                  </div>
                </div>
                <div className="pt-2">
                  <Button variant="outline" size="sm" className="w-full">
                    View Token Details
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="pt-6">
              <h3 className="font-medium mb-3">Treasury Safe</h3>
              <div className="space-y-2">
                <div>
                  <p className="text-sm text-gray-500">Safe Address</p>
                  <div className="flex items-center space-x-1">
                    <p className="font-mono text-sm truncate">{mockDeployedData.safeAddress}</p>
                    <a href="#" className="text-blue-600 hover:text-blue-800">
                      <ExternalLink className="h-3 w-3" />
                    </a>
                  </div>
                </div>
                <div className="pt-2">
                  <Button variant="outline" size="sm" className="w-full">
                    Manage Safe
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        <Card>
          <CardContent className="pt-6">
            <h3 className="font-medium mb-3">Initial Token Sale</h3>
            <div className="space-y-2">
              <div>
                <p className="text-sm text-gray-500">Sale ID</p>
                <p className="font-medium">{mockDeployedData.initialSaleId}</p>
              </div>
              <div className="pt-2 flex flex-col sm:flex-row gap-2">
                <Button variant="outline" size="sm" className="flex-1">
                  View Sale Details
                </Button>
                <Button size="sm" className="flex-1">
                  Manage Token Sale
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>

        <div className="flex justify-between border-t pt-6">
          <Button variant="outline" asChild>
            <Link href="/admin/restaurants">
              View All Restaurants
            </Link>
          </Button>
          
          <Button asChild>
            <Link href={financeRestaurantId ? `/admin/restaurants/${financeRestaurantId}/financials` : `/admin/restaurants/${mockDeployedData.restaurantId}`}>
              Go to Restaurant Hub
            </Link>
          </Button>
        </div>
      </div>
    </div>
  );
}
