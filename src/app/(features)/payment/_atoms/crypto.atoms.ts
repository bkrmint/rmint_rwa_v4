'use client';

import { atom } from 'jotai';
import { LucideIcon } from 'lucide-react';

// Define types for wallet providers and connected wallet
export type WalletProvider = {
  id: string;
  name: string;
  IconComponent: LucideIcon; // Store the component itself for easy rendering
};

export interface ConnectedWallet {
  providerId: string;
  providerName: string;
  address: string;
  IconComponent?: React.ElementType; // Added for displaying provider icon
}

// --- Mock Wallet Providers (e.g., MetaMask, Coinbase Wallet) ---
// In a real app, these might come from a configuration or wallet connector library
// For icons, you'd typically use actual logo components or SVGs. 
// We'll use generic Lucide icons as placeholders for now.
// You'll need to ensure you have appropriate icons if you want specific brand logos.
import { CreditCard, ShieldCheck } from 'lucide-react'; // Placeholder icons

export const availableWalletProvidersAtom = atom<WalletProvider[]>([
  { id: 'metamask', name: 'MetaMask', IconComponent: CreditCard }, // Replace with actual MetaMaskIcon
  { id: 'coinbase', name: 'Coinbase Wallet', IconComponent: ShieldCheck }, // Replace with actual CoinbaseWalletIcon
  // Add other wallet providers here
]);

// --- Atoms for Wallet State ---
export const selectedWalletProviderIdAtom = atom<string | null>(null);

// Atom to indicate if wallet connection is in progress
export const isWalletConnectingAtom = atom<boolean>(false);

// Atom to store details of the currently connected wallet
export const connectedWalletAtom = atom<ConnectedWallet | null>(null);

// Derived atom to easily check if a wallet is connected
export const isWalletConnectedAtom = atom<boolean>((get) => {
  const wallet = get(connectedWalletAtom);
  return !!wallet?.address;
});

// --- Token Types and Atoms ---
export type TokenData = {
  id: string;
  symbol: string;
  name: string;
  balance: number;
  usdPrice: number; // Price of 1 token in USD
  IconComponent: LucideIcon; // Placeholder for token icon
  // Potentially add: contractAddress, decimals, etc.
};

// Placeholder icons for tokens
import { Coins, CircleDollarSign as UsdcIcon, Bitcoin as EthIcon } from 'lucide-react'; // Reusing Bitcoin as ETH icon placeholder

// Mock token data for a connected wallet
// In a real app, this would be fetched after wallet connection
export const mockWalletTokens: TokenData[] = [
  {
    id: 'eth',
    symbol: 'ETH',
    name: 'Ethereum',
    balance: 0.5,
    usdPrice: 3000, // Example price
    IconComponent: EthIcon
  },
  {
    id: 'usdc',
    symbol: 'USDC',
    name: 'USD Coin',
    balance: 250.00,
    usdPrice: 1.00,
    IconComponent: UsdcIcon
  },
  {
    id: 'dai',
    symbol: 'DAI',
    name: 'Dai Stablecoin',
    balance: 50.00,
    usdPrice: 1.00,
    IconComponent: Coins // Generic coin icon for DAI
  }
];

// Atom to store the tokens available in the currently connected wallet
// For simulation, it's set to mock data if a wallet is connected.
export const walletTokensAtom = atom<TokenData[]>((get) => {
  const wallet = get(connectedWalletAtom);
  if (wallet?.address) {
    return mockWalletTokens; // Simulate fetching tokens for this wallet
  }
  return []; // No tokens if no wallet connected
});

// Import paymentAmountAtom from amount.atoms.ts to use in calculation
import { paymentAmountAtom } from './amount.atoms';

// Derived atom to calculate the payment amount in the selected token
export const paymentAmountInSelectedTokenAtom = atom<number | null>((get) => {
  const selectedToken = get(selectedTokenDetailsAtom);
  const paymentUSD = get(paymentAmountAtom); // Assuming paymentAmountAtom stores the USD value

  if (!selectedToken || paymentUSD === null || paymentUSD <= 0 || selectedToken.usdPrice <= 0) {
    return null;
  }
  return paymentUSD / selectedToken.usdPrice;
});

export type CryptoTokenId = string;

// Atom to store the ID of the selected crypto token for payment
export const selectedCryptoTokenIdAtom = atom<CryptoTokenId | null>(null);

// Derived atom that gets the full TokenData object for the selected ID
export const selectedTokenDetailsAtom = atom((get) => {
  const tokenId = get(selectedCryptoTokenIdAtom);
  const tokens = get(walletTokensAtom);
  if (!tokenId) return null;
  return tokens.find(token => token.id === tokenId) || null;
});

// Function to reset all crypto-related atoms to their initial states
export const resetCryptoAtoms = atom(null, (get, set) => {
  set(selectedWalletProviderIdAtom, null);
  set(isWalletConnectingAtom, false);
  set(connectedWalletAtom, null);
  set(selectedCryptoTokenIdAtom, null);
  // Derived atoms like walletTokensAtom, selectedTokenDetailsAtom, etc.,
  // will automatically update based on these resets.
});
