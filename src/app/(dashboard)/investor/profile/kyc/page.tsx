import KYCForm from '@/features/kyc-management/components/KycForm';

export default function KYCPage() {
  return (
    <div className="container py-6">
      <h1 className="text-2xl font-bold mb-6">KYC Verification</h1>
      <KYCForm />
    </div>
  );
}
