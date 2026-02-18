"use client";

import SmartAccountOverview from "@/features/smart-accounts/components/SmartAccountOverview";
import SmartAccountOnboarding from "@/features/smart-accounts/components/SmartAccountOnboarding";
import AlchemySmartAccount from "@/features/smart-accounts/components/AlchemySmartAccount";

export default function WalletOverviewPage() {
  return (
    <div className="space-y-10">
      <AlchemySmartAccount />
      {/* <SmartAccountOverview /> */}
      {/* <SmartAccountOnboarding /> */}
    </div>
  );
}
