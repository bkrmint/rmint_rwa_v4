'use client';

import { atom } from 'jotai';

export type PaymentMethodType = 'bank' | 'crypto' | 'stablecoin' | null;

export interface BankAccount {
  id: string;
  bankName: string;
  accountLast4: string;
  accountType: string;
}

export const savedBankAccounts: BankAccount[] = [
  {
    id: 'chase',
    bankName: 'Chase Bank',
    accountLast4: '7892',
    accountType: 'Checking'
  },
  {
    id: 'bofa',
    bankName: 'Bank of America',
    accountLast4: '1241',
    accountType: 'Savings'
  }
];

export const savedBankAccountsAtom = atom<BankAccount[]>(savedBankAccounts);

export const selectedPaymentMethodAtom = atom<PaymentMethodType>(null);

export const selectedBankAccountIdAtom = atom<string | null>(null);

export const selectedBankAccountDetailsAtom = atom<BankAccount | null>(
  (get) => {
    const accounts = get(savedBankAccountsAtom);
    const id = get(selectedBankAccountIdAtom);
    if (!id) return null;
    return accounts.find(acc => acc.id === id) || null;
  }
);
