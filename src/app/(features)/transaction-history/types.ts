// Defines the structure for a single transaction record

export type TransactionStatus =
  | 'Completed'
  | 'Pending'
  | 'Failed'
  | 'Funds Clearing'
  | 'Pending Wallet Confirmation';

export interface Transaction {
  id: string; // Unique identifier for the transaction
  dateTime: Date; // Date and time of the transaction
  asset: string; // The primary asset involved (e.g., ETH, BTC, USDC, USD for ACH)
  type: string; // Type of transaction (e.g., "Crypto Purchase", "Bank Deposit", "Withdrawal")
  descriptionLines: string[]; // Description, can be multiple lines
  amountFiat: number | null; // Amount in FIAT (e.g., USD)
  amountCrypto: number | null; // Amount in cryptocurrency
  cryptoSymbol: string | null; // Symbol of the crypto (e.g., ETH, BTC, USDC)
  status: TransactionStatus; // Status of the transaction
  statusDetails?: string; // Additional details for status (e.g., "1-3 days left", "Confirmation required")
  transactionIdOrReference: string | null; // Blockchain Tx ID or bank reference
  // For future use, e.g., link to a detailed view or block explorer
  detailsLink?: string; 
}
