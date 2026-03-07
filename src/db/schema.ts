import {
  pgTable,
  uuid,
  text,
  timestamp,
  pgEnum,
  boolean,
  jsonb,
  varchar,
  numeric,
  bigint,
  integer,
  uniqueIndex,
  index,
} from "drizzle-orm/pg-core";

export const userRoleEnum = pgEnum("user_role", [
  "pending",
  "investor",
  "chef",
  "admin",
  "compliance",
  "godmode",
]);

export const kycStatusEnum = pgEnum("kyc_status", [
  "none",
  "submitted",
  "approved",
  "rejected",
  "expired",
]);

export const userStatusEnum = pgEnum("user_status", [
  "onboarding",
  "active",
  "suspended",
  "banned",
]);

export const kycSubmissionStatusEnum = pgEnum("kyc_submission_status", [
  "not_started",
  "pending_documents",
  "pending_review",
  "approved",
  "rejected",
  "resubmission_required",
]);

export const kycDocumentTypeEnum = pgEnum("kyc_document_type", [
  "selfie",
  "id_front",
  "id_back",
  "proof_of_address",
]);

export const kycDocumentStatusEnum = pgEnum("kyc_document_status", [
  "pending",
  "verified",
  "rejected",
]);

export const users = pgTable("users", {
  id: uuid("id").defaultRandom().primaryKey(),
  walletAddress: text("wallet_address").unique().notNull(),
  eoaAddress: text("eoa_address"),
  email: text("email"),
  firstName: text("first_name"),
  lastName: text("last_name"),
  phone: text("phone"),
  role: userRoleEnum("role").default("pending").notNull(),
  kycStatus: kycStatusEnum("kyc_status").default("none").notNull(),
  status: userStatusEnum("status").default("onboarding").notNull(),
  notifyInvestments: boolean("notify_investments").default(true).notNull(),
  notifyDividends: boolean("notify_dividends").default(true).notNull(),
  notifyNewsletter: boolean("notify_newsletter").default(false).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const kycSubmissions = pgTable("kyc_submissions", {
  id: uuid("id").defaultRandom().primaryKey(),
  userId: uuid("user_id")
    .references(() => users.id)
    .unique()
    .notNull(),
  status: kycSubmissionStatusEnum("status").default("not_started").notNull(),
  submittedData: jsonb("submitted_data"),
  rejectionReason: text("rejection_reason"),
  submittedAt: timestamp("submitted_at"),
  reviewedAt: timestamp("reviewed_at"),
  onChainRegistered: boolean("on_chain_registered").default(false).notNull(),
  onChainTxHash: text("on_chain_tx_hash"),
  countryCode: varchar("country_code", { length: 2 }),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const kycDocuments = pgTable("kyc_documents", {
  id: uuid("id").defaultRandom().primaryKey(),
  kycSubmissionId: uuid("kyc_submission_id")
    .references(() => kycSubmissions.id)
    .notNull(),
  documentType: kycDocumentTypeEnum("document_type").notNull(),
  fileStoragePath: text("file_storage_path").notNull(),
  status: kycDocumentStatusEnum("status").default("pending").notNull(),
  uploadedAt: timestamp("uploaded_at").defaultNow().notNull(),
});

// --- Bank Accounts ---

export const bankAccountStatusEnum = pgEnum("bank_account_status", [
  "pending",
  "verified",
  "removed",
]);

export const bankAccounts = pgTable("bank_accounts", {
  id: uuid("id").defaultRandom().primaryKey(),
  userId: uuid("user_id")
    .references(() => users.id)
    .notNull(),
  bankName: text("bank_name").notNull(),
  accountNickname: text("account_nickname"),
  lastFour: varchar("last_four", { length: 4 }).notNull(),
  status: bankAccountStatusEnum("status").default("pending").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

// --- Bank Transactions ---

export const bankTransactionTypeEnum = pgEnum("bank_transaction_type", [
  "deposit",
  "withdrawal",
]);

export const bankTransactionStatusEnum = pgEnum("bank_transaction_status", [
  "pending",
  "processing",
  "completed",
  "failed",
]);

export const bankTransactions = pgTable("bank_transactions", {
  id: uuid("id").defaultRandom().primaryKey(),
  userId: uuid("user_id")
    .references(() => users.id)
    .notNull(),
  bankAccountId: uuid("bank_account_id")
    .references(() => bankAccounts.id)
    .notNull(),
  type: bankTransactionTypeEnum("type").notNull(),
  amount: numeric("amount", { precision: 18, scale: 2 }).notNull(),
  currency: varchar("currency", { length: 3 }).default("USD").notNull(),
  status: bankTransactionStatusEnum("status").default("pending").notNull(),
  reference: text("reference"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

// --- Linked External Wallets ---

export const walletTypeEnum = pgEnum("wallet_type", [
  "metamask",
  "walletconnect",
  "coinbase",
  "other",
]);

export const linkedWallets = pgTable("linked_wallets", {
  id: uuid("id").defaultRandom().primaryKey(),
  userId: uuid("user_id")
    .references(() => users.id)
    .notNull(),
  address: text("address").notNull(),
  nickname: text("nickname"),
  walletType: walletTypeEnum("wallet_type").default("other").notNull(),
  verificationSignature: text("verification_signature"),
  linkedAt: timestamp("linked_at").defaultNow().notNull(),
});

// =====================================================
// Third-Party Provider Tables
// These tables store data managed by external providers
// (Stripe, Sumsub, etc.). Entries are created/updated by
// provider processes (API responses, webhooks).
// =====================================================

export const kycVerificationProviderEnum = pgEnum("kyc_verification_provider", [
  "stripe_identity",
  "sumsub",
  "manual",
]);

export const stripeCustomers = pgTable("stripe_customers", {
  id: uuid("id").defaultRandom().primaryKey(),
  userId: uuid("user_id")
    .references(() => users.id)
    .unique()
    .notNull(),
  stripeCustomerId: text("stripe_customer_id").unique().notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const kycVerifications = pgTable("kyc_verifications", {
  id: uuid("id").defaultRandom().primaryKey(),
  kycSubmissionId: uuid("kyc_submission_id")
    .references(() => kycSubmissions.id)
    .notNull(),
  provider: kycVerificationProviderEnum("provider").notNull(),
  providerSessionId: text("provider_session_id"),
  providerStatus: text("provider_status"),
  providerResponse: jsonb("provider_response"),
  verifiedAt: timestamp("verified_at"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const stripePaymentMethods = pgTable("stripe_payment_methods", {
  id: uuid("id").defaultRandom().primaryKey(),
  bankAccountId: uuid("bank_account_id")
    .references(() => bankAccounts.id)
    .notNull(),
  stripePaymentMethodId: text("stripe_payment_method_id").unique().notNull(),
  stripeSetupIntentId: text("stripe_setup_intent_id"),
  providerStatus: text("provider_status"),
  providerResponse: jsonb("provider_response"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const stripePaymentIntents = pgTable("stripe_payment_intents", {
  id: uuid("id").defaultRandom().primaryKey(),
  bankTransactionId: uuid("bank_transaction_id")
    .references(() => bankTransactions.id)
    .notNull(),
  stripePaymentIntentId: text("stripe_payment_intent_id").unique().notNull(),
  providerStatus: text("provider_status"),
  providerResponse: jsonb("provider_response"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

// --- Type Exports ---

export type User = typeof users.$inferSelect;
export type NewUser = typeof users.$inferInsert;
export type KycSubmission = typeof kycSubmissions.$inferSelect;
export type NewKycSubmission = typeof kycSubmissions.$inferInsert;
export type KycDocument = typeof kycDocuments.$inferSelect;
export type NewKycDocument = typeof kycDocuments.$inferInsert;
export type BankAccount = typeof bankAccounts.$inferSelect;
export type NewBankAccount = typeof bankAccounts.$inferInsert;
export type BankTransaction = typeof bankTransactions.$inferSelect;
export type NewBankTransaction = typeof bankTransactions.$inferInsert;
export type LinkedWallet = typeof linkedWallets.$inferSelect;
export type NewLinkedWallet = typeof linkedWallets.$inferInsert;
export type StripeCustomer = typeof stripeCustomers.$inferSelect;
export type KycVerification = typeof kycVerifications.$inferSelect;
export type StripePaymentMethod = typeof stripePaymentMethods.$inferSelect;
export type StripePaymentIntent = typeof stripePaymentIntents.$inferSelect;

// =====================================================
// Finance Domain Tables (Restaurant Financial Engine)
// Row-level multi-tenancy: restaurantId on every table
// =====================================================

export const restaurantStatusEnum = pgEnum("restaurant_status", [
  "PROVISIONING",
  "BUILDOUT",
  "OPERATING",
  "PAUSED",
  "ARCHIVED",
]);

export const accountTypeEnum = pgEnum("account_type", [
  "ASSET",
  "LIABILITY",
  "REVENUE",
  "COGS",
  "EXPENSE",
  "EQUITY",
]);

export const eventTypeEnum = pgEnum("event_type", [
  "SALE",
  "SALE_CRYPTO",
  "REFUND",
  "TIP",
  "TIP_PAYOUT",
  "FOOD_PURCHASE",
  "ROYALTY_ACCRUAL",
  "ROYALTY_PAYMENT",
  "PAYROLL",
  "RENT",
  "EXPENSE",
  "RMINT_PLATFORM_FEE",
  "RMINT_EQUITY_DISTRIBUTION",
  "INVESTOR_DISTRIBUTION",
  "INVESTOR_CAPITAL",
  "BUILDOUT_CAPEX",
  "PROTOCOL_FEE",
  "WASTE",
  "ADJUSTMENT",
]);

export const sourceSystemEnum = pgEnum("source_system", [
  "CONSUMER_NOTEBOOK",
  "CREATOR_NOTEBOOK",
  "AI_KERNEL",
  "DEFI_PROTOCOL",
  "MANUAL",
  "PAYROLL_SYSTEM",
  "BANK_FEED",
]);

export const paymentMethodEnum = pgEnum("payment_method", [
  "CARD",
  "RMUSD",
  "CRYPTO_OTHER",
  "CASH",
]);

export const expenseStatusEnum = pgEnum("expense_status", [
  "PAID",
  "PENDING",
  "RECURRING",
  "CANCELLED",
]);

export const royaltyStatusEnum = pgEnum("royalty_status", [
  "ACCRUED",
  "PAID",
  "PENDING",
]);

export const distributionStatusEnum = pgEnum("distribution_status", [
  "COMPUTED",
  "APPROVED",
  "DISTRIBUTED",
  "ON_CHAIN_CONFIRMED",
]);

export const restaurants = pgTable("restaurants", {
  id: uuid("id").defaultRandom().primaryKey(),
  name: text("name").notNull(),
  location: text("location").notNull(),
  status: restaurantStatusEnum("status").default("PROVISIONING").notNull(),
  spvEntityName: text("spv_entity_name"),
  spvContractAddress: text("spv_contract_address"),
  onChainAddress: text("on_chain_address"),
  rmintEquityShare: numeric("rmint_equity_share", { precision: 5, scale: 4 }).default("0.3000").notNull(),
  platformFeeRate: numeric("platform_fee_rate", { precision: 5, scale: 4 }).default("0.0400").notNull(),
  creatorRoyaltyPlatformShare: numeric("creator_royalty_platform_share", { precision: 5, scale: 4 }).default("0.3000").notNull(),
  creatorPayoutShare: numeric("creator_payout_share", { precision: 5, scale: 4 }).default("0.7000").notNull(),
  timezone: text("timezone").default("America/New_York").notNull(),
  currency: varchar("currency", { length: 3 }).default("USD").notNull(),
  fiscalYearStart: integer("fiscal_year_start").default(1).notNull(),
  openDate: timestamp("open_date"),
  buildBudget: numeric("build_budget", { precision: 14, scale: 2 }),
  config: jsonb("config"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const restaurantAccounts = pgTable("restaurant_accounts", {
  id: uuid("id").defaultRandom().primaryKey(),
  restaurantId: uuid("restaurant_id")
    .references(() => restaurants.id, { onDelete: "cascade" })
    .notNull(),
  code: varchar("code", { length: 10 }).notNull(),
  name: text("name").notNull(),
  type: accountTypeEnum("type").notNull(),
  parentCode: varchar("parent_code", { length: 10 }),
  isSystem: boolean("is_system").default(false).notNull(),
  isActive: boolean("is_active").default(true).notNull(),
}, (t) => [
  uniqueIndex("restaurant_accounts_restaurant_id_code_idx").on(t.restaurantId, t.code),
  index("restaurant_accounts_type_idx").on(t.restaurantId, t.type),
]);

export const journalEntries = pgTable("journal_entries", {
  id: uuid("id").defaultRandom().primaryKey(),
  restaurantId: uuid("restaurant_id")
    .references(() => restaurants.id, { onDelete: "cascade" })
    .notNull(),
  sequenceNumber: bigint("sequence_number", { mode: "bigint" }).notNull(),
  eventType: eventTypeEnum("event_type").notNull(),
  timestamp: timestamp("timestamp").defaultNow().notNull(),
  entries: jsonb("entries").notNull(),
  metadata: jsonb("metadata"),
  sourceSystem: sourceSystemEnum("source_system").default("MANUAL").notNull(),
  sourceEventId: text("source_event_id"),
  createdBy: text("created_by").default("system").notNull(),
  description: text("description"),
}, (t) => [
  uniqueIndex("journal_entries_restaurant_seq_idx").on(t.restaurantId, t.sequenceNumber),
  index("journal_entries_event_type_idx").on(t.restaurantId, t.eventType),
  index("journal_entries_timestamp_idx").on(t.restaurantId, t.timestamp),
]);

export const restaurantSales = pgTable("restaurant_sales", {
  id: uuid("id").defaultRandom().primaryKey(),
  restaurantId: uuid("restaurant_id")
    .references(() => restaurants.id, { onDelete: "cascade" })
    .notNull(),
  journalEntryId: uuid("journal_entry_id")
    .references(() => journalEntries.id)
    .unique()
    .notNull(),
  orderId: text("order_id"),
  orderDate: timestamp("order_date").defaultNow().notNull(),
  customerId: text("customer_id"),
  items: jsonb("items").default([]).notNull(),
  subtotal: numeric("subtotal", { precision: 12, scale: 2 }).notNull(),
  tax: numeric("tax", { precision: 12, scale: 2 }).default("0").notNull(),
  tip: numeric("tip", { precision: 12, scale: 2 }).default("0").notNull(),
  total: numeric("total", { precision: 12, scale: 2 }).notNull(),
  paymentMethod: paymentMethodEnum("payment_method").default("CARD").notNull(),
  cBeadId: text("c_bead_id"),
  platformFee: numeric("platform_fee", { precision: 12, scale: 2 }).default("0").notNull(),
  creatorRoyalty: numeric("creator_royalty", { precision: 12, scale: 2 }).default("0").notNull(),
}, (t) => [
  index("restaurant_sales_restaurant_date_idx").on(t.restaurantId, t.orderDate),
]);

export const restaurantExpenses = pgTable("restaurant_expenses", {
  id: uuid("id").defaultRandom().primaryKey(),
  restaurantId: uuid("restaurant_id")
    .references(() => restaurants.id, { onDelete: "cascade" })
    .notNull(),
  journalEntryId: uuid("journal_entry_id")
    .references(() => journalEntries.id)
    .unique()
    .notNull(),
  date: timestamp("date").defaultNow().notNull(),
  accountCode: varchar("account_code", { length: 10 }).notNull(),
  vendor: text("vendor").notNull(),
  description: text("description").notNull(),
  amount: numeric("amount", { precision: 12, scale: 2 }).notNull(),
  paymentMethod: paymentMethodEnum("payment_method").default("CARD").notNull(),
  status: expenseStatusEnum("status").default("PAID").notNull(),
  isRecurring: boolean("is_recurring").default(false).notNull(),
  receiptUrl: text("receipt_url"),
  approvedBy: text("approved_by"),
  notes: text("notes"),
}, (t) => [
  index("restaurant_expenses_restaurant_date_idx").on(t.restaurantId, t.date),
  index("restaurant_expenses_account_idx").on(t.restaurantId, t.accountCode),
]);

export const payrollEntries = pgTable("payroll_entries", {
  id: uuid("id").defaultRandom().primaryKey(),
  restaurantId: uuid("restaurant_id")
    .references(() => restaurants.id, { onDelete: "cascade" })
    .notNull(),
  journalEntryId: uuid("journal_entry_id")
    .references(() => journalEntries.id)
    .unique()
    .notNull(),
  employeeName: text("employee_name").notNull(),
  role: text("role").notNull(),
  payPeriodStart: timestamp("pay_period_start").notNull(),
  payPeriodEnd: timestamp("pay_period_end").notNull(),
  hoursWorked: numeric("hours_worked", { precision: 8, scale: 2 }),
  hourlyRate: numeric("hourly_rate", { precision: 8, scale: 2 }),
  grossPay: numeric("gross_pay", { precision: 12, scale: 2 }).notNull(),
  taxes: numeric("taxes", { precision: 12, scale: 2 }).default("0").notNull(),
  benefits: numeric("benefits", { precision: 12, scale: 2 }).default("0").notNull(),
  netPay: numeric("net_pay", { precision: 12, scale: 2 }).notNull(),
  tipShare: numeric("tip_share", { precision: 12, scale: 2 }).default("0").notNull(),
}, (t) => [
  index("payroll_entries_restaurant_period_idx").on(t.restaurantId, t.payPeriodStart),
]);

export const creatorRoyaltyEntries = pgTable("creator_royalty_entries", {
  id: uuid("id").defaultRandom().primaryKey(),
  restaurantId: uuid("restaurant_id")
    .references(() => restaurants.id, { onDelete: "cascade" })
    .notNull(),
  journalEntryId: uuid("journal_entry_id")
    .references(() => journalEntries.id)
    .unique()
    .notNull(),
  creatorId: text("creator_id").notNull(),
  creatorName: text("creator_name").notNull(),
  recipeName: text("recipe_name").notNull(),
  orderId: text("order_id"),
  grossRoyalty: numeric("gross_royalty", { precision: 12, scale: 2 }).notNull(),
  creatorPayout: numeric("creator_payout", { precision: 12, scale: 2 }).notNull(),
  rmintShare: numeric("rmint_share", { precision: 12, scale: 2 }).notNull(),
  status: royaltyStatusEnum("status").default("ACCRUED").notNull(),
  payoutDate: timestamp("payout_date"),
  payoutTxHash: text("payout_tx_hash"),
}, (t) => [
  index("creator_royalty_restaurant_creator_idx").on(t.restaurantId, t.creatorId),
  index("creator_royalty_status_idx").on(t.restaurantId, t.status),
]);

export const investorRecords = pgTable("investor_records", {
  id: uuid("id").defaultRandom().primaryKey(),
  restaurantId: uuid("restaurant_id")
    .references(() => restaurants.id, { onDelete: "cascade" })
    .notNull(),
  investorId: uuid("investor_id")
    .references(() => users.id)
    .notNull(),
  investorName: text("investor_name").notNull(),
  tokenBalance: numeric("token_balance", { precision: 18, scale: 8 }).default("0").notNull(),
  ownershipPct: numeric("ownership_pct", { precision: 8, scale: 6 }).default("0").notNull(),
  totalInvested: numeric("total_invested", { precision: 14, scale: 2 }).default("0").notNull(),
  totalDistributed: numeric("total_distributed", { precision: 14, scale: 2 }).default("0").notNull(),
  lastDistributionDate: timestamp("last_distribution_date"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
}, (t) => [
  uniqueIndex("investor_records_restaurant_investor_idx").on(t.restaurantId, t.investorId),
]);

export const distributions = pgTable("distributions", {
  id: uuid("id").defaultRandom().primaryKey(),
  restaurantId: uuid("restaurant_id")
    .references(() => restaurants.id, { onDelete: "cascade" })
    .notNull(),
  journalEntryId: uuid("journal_entry_id")
    .references(() => journalEntries.id)
    .unique(),
  period: varchar("period", { length: 20 }).notNull(),
  grossRevenue: numeric("gross_revenue", { precision: 14, scale: 2 }).notNull(),
  operatingCosts: numeric("operating_costs", { precision: 14, scale: 2 }).notNull(),
  netProfit: numeric("net_profit", { precision: 14, scale: 2 }).notNull(),
  rmintShare: numeric("rmint_share", { precision: 14, scale: 2 }).notNull(),
  investorPool: numeric("investor_pool", { precision: 14, scale: 2 }).notNull(),
  distributionsList: jsonb("distributions_list").default([]).notNull(),
  onChainTxHash: text("on_chain_tx_hash"),
  status: distributionStatusEnum("status").default("COMPUTED").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
}, (t) => [
  index("distributions_restaurant_period_idx").on(t.restaurantId, t.period),
]);

export const budgetLines = pgTable("budget_lines", {
  id: uuid("id").defaultRandom().primaryKey(),
  restaurantId: uuid("restaurant_id")
    .references(() => restaurants.id, { onDelete: "cascade" })
    .notNull(),
  accountCode: varchar("account_code", { length: 10 }).notNull(),
  monthlyBudget: numeric("monthly_budget", { precision: 14, scale: 2 }).notNull(),
  startMonth: timestamp("start_month").notNull(),
  endMonth: timestamp("end_month"),
  notes: text("notes"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
}, (t) => [
  index("budget_lines_restaurant_account_idx").on(t.restaurantId, t.accountCode),
]);

// --- Finance Type Exports ---

export type Restaurant = typeof restaurants.$inferSelect;
export type NewRestaurant = typeof restaurants.$inferInsert;
export type RestaurantAccount = typeof restaurantAccounts.$inferSelect;
export type JournalEntry = typeof journalEntries.$inferSelect;
export type NewJournalEntry = typeof journalEntries.$inferInsert;
export type RestaurantSale = typeof restaurantSales.$inferSelect;
export type NewRestaurantSale = typeof restaurantSales.$inferInsert;
export type RestaurantExpense = typeof restaurantExpenses.$inferSelect;
export type NewRestaurantExpense = typeof restaurantExpenses.$inferInsert;
export type PayrollEntry = typeof payrollEntries.$inferSelect;
export type CreatorRoyaltyEntry = typeof creatorRoyaltyEntries.$inferSelect;
export type InvestorRecord = typeof investorRecords.$inferSelect;
export type Distribution = typeof distributions.$inferSelect;
export type BudgetLine = typeof budgetLines.$inferSelect;
