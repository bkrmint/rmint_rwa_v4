export const CHAIN_ID = {
  BASE_SEPOLIA: 84532,
  BASE_MAINNET: 8453,
} as const;

export const ACTIVE_CHAIN_ID = CHAIN_ID.BASE_SEPOLIA;

export const REG_D_LOCKUP_DAYS = 365;

export const TOKEN_DECIMALS = 18;
export const USDC_DECIMALS = 6;

export const ROLES = {
  ADMIN: "admin",
  INVESTOR: "investor",
  CHEF: "chef",
  COMPLIANCE: "compliance",
  LEGAL: "legal",
  AUDITOR: "auditor",
  AI: "ai",
  RESTAURANT: "restaurant",
} as const;

export type UserRole = (typeof ROLES)[keyof typeof ROLES];
