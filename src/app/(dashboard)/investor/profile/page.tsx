import { redirect } from 'next/navigation';

export default function ProfileIndexPage() {
  // Redirect to the KYC page by default
  redirect('/investor/profile/kyc');
}
