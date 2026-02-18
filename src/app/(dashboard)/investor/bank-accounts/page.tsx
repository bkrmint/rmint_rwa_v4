'use client';

import { BankAccountsForm } from '@/features/bank-transfer/components';

export default function BankAccountsPage() {
  return (
    <div className="flex flex-col space-y-6">
      <BankAccountsForm />
    </div>
  );
}
