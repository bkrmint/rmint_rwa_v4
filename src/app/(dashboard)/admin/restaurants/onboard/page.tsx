import { redirect } from 'next/navigation';

export default function OnboardPage() {
  // Redirect to step1 by default
  redirect('/admin/restaurants/onboard/step1');
}
