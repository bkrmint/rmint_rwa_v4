import { createInsertSchema, createSelectSchema } from "drizzle-typebox";
import {
  users,
  kycSubmissions,
  kycDocuments,
  bankAccounts,
  bankTransactions,
  linkedWallets,
  stripeCustomers,
  kycVerifications,
  stripePaymentMethods,
  stripePaymentIntents,
} from "@/db/schema";

export const insertUserSchema = createInsertSchema(users);
export const selectUserSchema = createSelectSchema(users);

export const insertKycSubmissionSchema = createInsertSchema(kycSubmissions);
export const selectKycSubmissionSchema = createSelectSchema(kycSubmissions);

export const insertKycDocumentSchema = createInsertSchema(kycDocuments);
export const selectKycDocumentSchema = createSelectSchema(kycDocuments);

export const insertBankAccountSchema = createInsertSchema(bankAccounts);
export const selectBankAccountSchema = createSelectSchema(bankAccounts);

export const insertBankTransactionSchema = createInsertSchema(bankTransactions);
export const selectBankTransactionSchema = createSelectSchema(bankTransactions);

export const insertLinkedWalletSchema = createInsertSchema(linkedWallets);
export const selectLinkedWalletSchema = createSelectSchema(linkedWallets);

export const insertStripeCustomerSchema = createInsertSchema(stripeCustomers);
export const selectStripeCustomerSchema = createSelectSchema(stripeCustomers);

export const insertKycVerificationSchema = createInsertSchema(kycVerifications);
export const selectKycVerificationSchema = createSelectSchema(kycVerifications);

export const insertStripePaymentMethodSchema = createInsertSchema(stripePaymentMethods);
export const selectStripePaymentMethodSchema = createSelectSchema(stripePaymentMethods);

export const insertStripePaymentIntentSchema = createInsertSchema(stripePaymentIntents);
export const selectStripePaymentIntentSchema = createSelectSchema(stripePaymentIntents);
