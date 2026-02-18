'use client'; // Atoms are used in client components

import { atom } from 'jotai';

export type PaymentStep =
  | 'ENTER_AMOUNT'
  | 'SELECT_METHOD'
  | 'BANK_DETAILS'        // Placeholder for now
  | 'BANK_AUTHORIZATION_REVIEW' // New step for bank auth review
  | 'WALLET_CONNECT'      // Placeholder for now
  | 'SELECT_TOKEN'        // Placeholder for now
  | 'CRYPTO_REVIEW_PAYMENT' // Added new step for crypto payment review
  | 'REVIEW_PAYMENT'      // Placeholder for now
  | 'PROCESSING'          // Placeholder for now
  | 'PAYMENT_OUTCOME'    // Placeholder for now
  | 'CRYPTO_PAYMENT_REJECTED' // New step for when user rejects crypto tx in wallet
  | 'CRYPTO_PAYMENT_FAILED'  // New step for other crypto payment failures
  | 'BANK_PAYMENT_FAILED'  // New step for bank payment failures
  | 'BANK_PAYMENT_SUCCESS';  // New step for successful bank payments

export const currentStepAtom = atom<PaymentStep>('ENTER_AMOUNT');
export const isPaymentLoadingAtom = atom(false);
export const paymentErrorAtom = atom<string | null>(null); // General error for steps

// Atom to indicate if a crypto payment is currently being processed (e.g., waiting for wallet confirmation)
export const isCryptoPaymentProcessingAtom = atom<boolean>(false);

// Atoms for payment outcome
export const paymentSuccessAtom = atom<boolean | null>(null);
export const paymentMessageAtom = atom<string>(''); // General outcome message
export const paymentFailureReasonAtom = atom<string | null>(null); // Specific reason for crypto failure
export const paymentErrorCodeAtom = atom<string | null>(null); // Error code for payment failures
export const bankAccountDetailsAtom = atom<{ bank: string, accountNumber: string } | null>(null); // Bank account details for bank payments
export const transactionIdAtom = atom<string | null>(null); // For crypto payments
export const transactionTimestampAtom = atom<Date | null>(null); // For crypto payments

// Atom to track if the user wants to make another payment from the outcome screen
export const wantsToMakeAnotherPaymentAtom = atom<boolean>(false);
