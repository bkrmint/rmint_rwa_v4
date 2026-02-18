'use client';

import { atom } from 'jotai';

// Atom to store the raw payment amount (e.g., 100.50)
export const paymentAmountAtom = atom<number | null>(null); // Allow null for initial/reset state

// Atom to store the display string for the payment amount (e.g., "100.50")
// This can be useful if you need to manage the input field's string value separately
// or handle more complex formatting/parsing that isn't directly a number.
export const paymentAmountDisplayAtom = atom<string>('');

// Atom for validation error related to the amount
export const amountErrorAtom = atom<string | null>(null);
