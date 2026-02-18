'use client';

import SmartAccountOverview from '@/features/smart-accounts/components/SmartAccountOverview';
import SmartAccountOnboarding from '@/features/smart-accounts/components/SmartAccountOnboarding';

export default function ChefWalletOverviewPage() {
  return (
    <div className="space-y-10">
      <SmartAccountOverview />
      <SmartAccountOnboarding />
    </div>
  );
}
