"use client";

import SignerManagement from "@/features/smart-accounts/components/SignerManagement";
import AlchemySigningDevice from "@/features/smart-accounts/components/AlchemySigningDevice";

export default function WalletSignersPage() {
  return (
    <>
      <AlchemySigningDevice />
      <SignerManagement />
    </>
  );
}
