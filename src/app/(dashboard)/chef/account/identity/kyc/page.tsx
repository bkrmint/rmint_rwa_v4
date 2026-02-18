'use client';

import KYCForm from '@/features/kyc-management/components/KycForm';
import KycVerified from '@/features/kyc-management/components/KycVerified';

export default function ChefKYCPage() {
  return (
    <div className="space-y-8">
      <KYCForm />
      <KycVerified />
    </div>
  );
}
