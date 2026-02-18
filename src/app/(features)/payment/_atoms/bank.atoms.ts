'use client';

import { atom } from 'jotai';

// Atom to store the ID of the selected bank account
export const selectedBankAccountIdAtom = atom<string | null>(null);

// Atom to store any error specific to bank operations
export const bankPaymentErrorAtom = atom<string | null>(null);

// Placeholder for other bank-related atoms (e.g., bank accounts list, verification status)

/**
 * Resets all bank-related payment atoms to their initial states.
 */
export const resetBankAtoms = () => {
  // In Jotai, direct atom updates are usually done via useSetAtom or store.set outside components.
  // For a reset function like this called from within a component context (e.g., via a button click),
  // you'd typically call the individual setter functions obtained from useAtom hooks.
  // However, if this function were to be used in a way that it doesn't have access to those hooks
  // (e.g., a global reset utility), other strategies like a dedicated reset atom or store access would be needed.
  // For now, this function serves as a conceptual placeholder for where reset logic would go.
  // Actual setters will be called in the component that uses this.
  console.log('Resetting bank atoms (placeholder)');
  // Example of how it might look if setters were available here (conceptual):
  // set(selectedBankAccountIdAtom, null);
  // set(bankPaymentErrorAtom, null);
};

// If you have a global store instance and want to reset atoms directly (less common with useAtom hook pattern):
// import { store } from './store'; // Assuming you have a central store export
// export const resetBankAtomsStore = () => {
//   store.set(selectedBankAccountIdAtom, null);
//   store.set(bankPaymentErrorAtom, null);
// };
