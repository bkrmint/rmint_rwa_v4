'use client';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Eye } from 'lucide-react';

// Mock verification data
const mockVerificationData = {
  status: 'APPROVED',
  verifiedDate: 'Jan 20, 2025',
  accreditationLevel: 'Accredited Investor',
  nextReviewDate: 'Jan 20, 2027'
};

export default function KycVerified() {
  const handleViewDocuments = () => {
    // In a real implementation, this would open a modal or navigate to a documents page
    console.log('View submitted documents clicked');
  };

  return (
    <div className="w-full max-w-4xl mx-auto py-6">
      <div className="space-y-6">
        <h1 className="text-2xl font-bold tracking-tight">My KYC verification status</h1>
        
        <Card className="shadow-sm border-border">
          <CardHeader className="pb-3">
            <CardTitle className="text-xl">Current KYC status:</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center gap-2">
                <Badge 
                  variant="default" 
                  className="bg-success/10 text-success border-success/20 px-3 py-1 text-base font-medium w-fit"
                >
                  {mockVerificationData.status}
                </Badge>
                <span className="text-sm text-muted-foreground">
                  (Last Verified: {mockVerificationData.verifiedDate})
                </span>
              </div>
              
              <div className="space-y-4 pt-2">
                <div>
                  <p className="text-sm text-muted-foreground">Accreditation Level (if applicable):</p>
                  <p className="font-medium">{mockVerificationData.accreditationLevel}</p>
                </div>
                
                <div>
                  <p className="text-sm text-muted-foreground">Next Review/Refresh Due:</p>
                  <p className="font-medium">{mockVerificationData.nextReviewDate}</p>
                </div>
                
                <div className="pt-2">
                  <Button 
                    variant="outline" 
                    className="flex items-center gap-2"
                    onClick={handleViewDocuments}
                  >
                    <Eye className="h-4 w-4" />
                    View Submitted Documents (Read-Only)
                  </Button>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
