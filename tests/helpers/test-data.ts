export const TEST_WALLET =
  "0x1234567890abcdef1234567890abcdef12345678";

export const INVESTOR_ROUTES = [
  "/investor/bank-transfer",
  "/investor/profile/kyc",
  "/investor/wallet/smart-account",
  "/investor/wallet/signers",
  "/investor/wallet/personal",
  "/investor/profile/details",
] as const;

export const ADMIN_ROUTES = [
  "/admin/restaurants/portfolio",
] as const;

export const CHEF_ROUTES = [
  "/chef/profile/details",
] as const;

export const PROTECTED_PATHS = [
  "/investor/profile/details",
  "/admin/restaurants/portfolio",
  "/chef/profile/details",
] as const;

export const PUBLIC_PATHS = [
  "/auth/login",
  "/auth/investor/login",
  "/auth/admin/login",
  "/auth/chef/login",
] as const;

export const CONSOLE_SPAM_PATTERNS = [
  "LayoutClient",
  "Rendering expanded sidebar",
];
