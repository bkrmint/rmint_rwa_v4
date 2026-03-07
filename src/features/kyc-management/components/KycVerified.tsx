'use client';

import { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { Eye, CheckCircle } from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { fetchKycStatus } from '../services/kyc';

interface KycStatusData {
  hasSubmission: boolean;
  submission?: {
    id: string;
    status: string;
    submittedAt: string;
    reviewedAt: string | null;
    rejectionReason: string | null;
    onChainRegistered: boolean;
    countryCode: string | null;
  };
  documents?: Array<{
    id: string;
    documentType: string;
    status: string;
    uploadedAt: string;
  }>;
}

const DOC_TYPE_LABELS: Record<string, string> = {
  selfie: 'Selfie Photo',
  id_front: "Driver's License (Front)",
  id_back: "Driver's License (Back)",
  proof_of_address: 'Proof of Address',
};

export default function KycVerified() {
  const [data, setData] = useState<KycStatusData | null>(null);
  const [loading, setLoading] = useState(true);
  const { authFetch } = useAuth();

  useEffect(() => {
    async function load() {
      try {
        const status = await fetchKycStatus(authFetch);
        setData(status);
      } catch {
        // Status will remain null, UI handles gracefully
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [authFetch]);

  if (loading) {
    return (
      <div className="w-full max-w-4xl mx-auto py-6 space-y-4">
        <Skeleton className="h-8 w-64" />
        <Skeleton className="h-48 w-full" />
      </div>
    );
  }

  if (!data?.hasSubmission || !data.submission) {
    return (
      <div className="w-full max-w-4xl mx-auto py-6">
        <p className="text-muted-foreground">No KYC submission found.</p>
      </div>
    );
  }

  const { submission, documents } = data;
  const verifiedDate = submission.reviewedAt
    ? new Date(submission.reviewedAt).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' })
    : submission.submittedAt
      ? new Date(submission.submittedAt).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' })
      : 'N/A';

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
                  className={
                    submission.status === 'approved'
                      ? 'bg-success/10 text-success border-success/20 px-3 py-1 text-base font-medium w-fit'
                      : 'px-3 py-1 text-base font-medium w-fit'
                  }
                >
                  {submission.status.replace(/_/g, ' ').toUpperCase()}
                </Badge>
                <span className="text-sm text-muted-foreground">
                  (Last Verified: {verifiedDate})
                </span>
              </div>

              <div className="space-y-4 pt-2">
                {submission.onChainRegistered && (
                  <div className="flex items-center gap-2 text-sm text-green-600 dark:text-green-400">
                    <CheckCircle className="h-4 w-4" />
                    <span>Registered on-chain</span>
                  </div>
                )}

                {documents && documents.length > 0 && (
                  <div>
                    <p className="text-sm text-muted-foreground mb-2">Submitted Documents:</p>
                    <div className="space-y-1">
                      {documents.map((doc) => (
                        <div key={doc.id} className="flex items-center gap-2 text-sm">
                          <Badge variant="outline" className="text-xs">
                            {doc.status}
                          </Badge>
                          <span>{DOC_TYPE_LABELS[doc.documentType] || doc.documentType}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                <div className="pt-2">
                  <Button
                    variant="outline"
                    className="flex items-center gap-2"
                    disabled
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
