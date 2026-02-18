"use client";

// Skip static generation for this page
export const dynamic = "force-dynamic";

import React from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { CheckCircle, ExternalLink } from 'lucide-react';
import Link from 'next/link';

export default function TokenizationSuccessPage() {
  // Mock data for deployed tokenization
  const mockDeployedData = {
    restaurantName: 'La Pizzeria Divina',
    restaurantId: 'REST-33131-05',
    deploymentDate: new Date().toLocaleDateString(),
    deploymentTime: new Date().toLocaleTimeString(),
    tokenAddress: '0x1234567890abcdef1234567890abcdef12345678',
    safeAddress: '0xabcdef1234567890abcdef1234567890abcdef12',
    initialSaleId: 'SALE-33131-05-01',
    deploymentTxHash: '0x8976543210fedcba8976543210fedcba89765432',
  };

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
          <Button 
            variant="outline" 
            asChild
          >
            <Link href="/admin/restaurants">
              View All Restaurants
            </Link>
          </Button>
          
          <Button asChild>
            <Link href={`/admin/restaurants/${mockDeployedData.restaurantId}`}>
              Go to Restaurant Hub
            </Link>
          </Button>
        </div>
      </div>
    </div>
  );
}
