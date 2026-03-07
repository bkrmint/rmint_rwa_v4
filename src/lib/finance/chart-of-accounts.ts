// Standard RMINT Chart of Accounts — seeded for every new restaurant
// Operators can add sub-accounts but cannot remove system accounts

export type AccountTypeValue =
  | "ASSET"
  | "LIABILITY"
  | "REVENUE"
  | "COGS"
  | "EXPENSE"
  | "EQUITY";

export interface AccountSeed {
  code: string;
  name: string;
  type: AccountTypeValue;
  parentCode?: string;
}

export const STANDARD_ACCOUNTS: AccountSeed[] = [
  // ── ASSETS ──────────────────────────────────────────────────────────────
  { code: "1000", name: "Cash - Operating",          type: "ASSET" },
  { code: "1010", name: "Cash - Reserve",             type: "ASSET" },
  { code: "1020", name: "Cash - Crypto (RMUSD)",      type: "ASSET" },
  { code: "1100", name: "Accounts Receivable",        type: "ASSET" },
  { code: "1200", name: "Inventory - Food",           type: "ASSET" },
  { code: "1210", name: "Inventory - Beverage",       type: "ASSET" },
  { code: "1300", name: "Prepaid Expenses",           type: "ASSET" },
  { code: "1400", name: "Kitchen Equipment",          type: "ASSET" },
  { code: "1500", name: "Leasehold Improvements",     type: "ASSET" },

  // ── LIABILITIES ───────────────────────────────────────────────────────────
  { code: "2000", name: "Accounts Payable",               type: "LIABILITY" },
  { code: "2100", name: "Accrued Payroll",                type: "LIABILITY" },
  { code: "2200", name: "Sales Tax Payable",              type: "LIABILITY" },
  { code: "2300", name: "Creator Royalties Payable",      type: "LIABILITY" },
  { code: "2400", name: "Investor Distributions Payable", type: "LIABILITY" },
  { code: "2500", name: "RMINT Platform Fees Payable",    type: "LIABILITY" },

  // ── REVENUE ──────────────────────────────────────────────────────────────
  { code: "4000", name: "Food Sales",                type: "REVENUE" },
  { code: "4010", name: "Beverage Sales",            type: "REVENUE" },
  { code: "4020", name: "Merchandise / Other Sales", type: "REVENUE" },
  { code: "4100", name: "Tips Collected",            type: "REVENUE" },
  { code: "4200", name: "Catering Revenue",          type: "REVENUE" },

  // ── COGS ─────────────────────────────────────────────────────────────────
  { code: "5000", name: "Food Cost",               type: "COGS" },
  { code: "5010", name: "Beverage Cost",           type: "COGS" },
  { code: "5020", name: "Packaging / Supplies",    type: "COGS" },
  { code: "5100", name: "Creator Royalty Payouts", type: "COGS" },
  { code: "5200", name: "Waste / Spoilage",        type: "COGS" },

  // ── EXPENSES ──────────────────────────────────────────────────────────────
  { code: "6000", name: "Salaries & Wages",          type: "EXPENSE" },
  { code: "6010", name: "Payroll Taxes",             type: "EXPENSE" },
  { code: "6020", name: "Benefits",                  type: "EXPENSE" },
  { code: "6030", name: "Tips Paid Out",             type: "EXPENSE" },
  { code: "6100", name: "Rent / Lease",              type: "EXPENSE" },
  { code: "6110", name: "Utilities",                 type: "EXPENSE" },
  { code: "6120", name: "Insurance",                 type: "EXPENSE" },
  { code: "6200", name: "Marketing - Local",         type: "EXPENSE" },
  { code: "6210", name: "Marketing - Platform",      type: "EXPENSE" },
  { code: "6300", name: "Technology",                type: "EXPENSE" },
  { code: "6310", name: "Software & Subscriptions",  type: "EXPENSE" },
  { code: "6400", name: "Repairs & Maintenance",     type: "EXPENSE" },
  { code: "6500", name: "Professional Services",     type: "EXPENSE" },
  { code: "6600", name: "Licenses & Permits",        type: "EXPENSE" },
  { code: "6700", name: "RMINT Platform Fee",        type: "EXPENSE" },
  { code: "6800", name: "DeFi Protocol Fees",        type: "EXPENSE" },
  { code: "6900", name: "Miscellaneous",             type: "EXPENSE" },

  // ── EQUITY ────────────────────────────────────────────────────────────────
  { code: "8000", name: "Investor Capital",         type: "EQUITY" },
  { code: "8100", name: "RMINT Equity Share (30%)", type: "EQUITY" },
  { code: "8200", name: "Investor Distributions",  type: "EQUITY" },
  { code: "8300", name: "Retained Earnings",       type: "EQUITY" },
];
