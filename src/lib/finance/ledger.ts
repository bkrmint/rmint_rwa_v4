// RMINT Ledger Engine — Event-Sourced Double-Entry Journal
// Every financial event is an immutable journal entry.
// Entries are never updated or deleted — only new correcting events are appended.

import { db } from "@/db";
import {
  journalEntries,
  restaurantSales,
  restaurantExpenses,
  payrollEntries,
  creatorRoyaltyEntries,
} from "@/db/schema";
import { eq, desc } from "drizzle-orm";

export interface LedgerLine {
  accountCode: string;
  debit: number;
  credit: number;
}

export interface CreateJournalEntryInput {
  restaurantId: string;
  eventType: string;
  entries: LedgerLine[];
  sourceSystem?: string;
  sourceEventId?: string;
  createdBy?: string;
  description?: string;
  metadata?: Record<string, unknown>;
  timestamp?: Date;
}

function validateBalance(lines: LedgerLine[]): void {
  const totalDebits = lines.reduce((s, e) => s + e.debit, 0);
  const totalCredits = lines.reduce((s, e) => s + e.credit, 0);
  const diff = Math.abs(totalDebits - totalCredits);
  if (diff > 0.001) {
    throw new Error(
      `Journal entry out of balance: debits=${totalDebits.toFixed(2)}, credits=${totalCredits.toFixed(2)}`
    );
  }
}

async function nextSequenceNumber(restaurantId: string): Promise<bigint> {
  const last = await db
    .select({ sequenceNumber: journalEntries.sequenceNumber })
    .from(journalEntries)
    .where(eq(journalEntries.restaurantId, restaurantId))
    .orderBy(desc(journalEntries.sequenceNumber))
    .limit(1);
  return last[0] ? BigInt(last[0].sequenceNumber) + 1n : 1n;
}

export async function createJournalEntry(input: CreateJournalEntryInput) {
  validateBalance(input.entries);
  const seq = await nextSequenceNumber(input.restaurantId);

  const [entry] = await db
    .insert(journalEntries)
    .values({
      restaurantId: input.restaurantId,
      sequenceNumber: seq,
      eventType: input.eventType as typeof journalEntries.$inferInsert["eventType"],
      entries: input.entries,
      sourceSystem: (input.sourceSystem ?? "MANUAL") as typeof journalEntries.$inferInsert["sourceSystem"],
      sourceEventId: input.sourceEventId ?? null,
      createdBy: input.createdBy ?? "operator",
      description: input.description ?? null,
      metadata: input.metadata ?? {},
      timestamp: input.timestamp ?? new Date(),
    })
    .returning();

  return entry;
}

export async function recordSale(input: {
  restaurantId: string;
  orderId?: string;
  items: Array<{ name: string; quantity: number; unitPrice: number; category: string; creatorId?: string }>;
  subtotal: number;
  tax: number;
  tip: number;
  total: number;
  paymentMethod?: string;
  cBeadId?: string;
  platformFee?: number;
  creatorRoyalty?: number;
  sourceEventId?: string;
}) {
  const cashAccount = input.paymentMethod === "RMUSD" ? "1020" : "1000";
  const fee = input.platformFee ?? 0;
  const royalty = input.creatorRoyalty ?? 0;

  const journalEntry = await createJournalEntry({
    restaurantId: input.restaurantId,
    eventType: input.paymentMethod === "RMUSD" ? "SALE_CRYPTO" : "SALE",
    entries: [
      { accountCode: cashAccount, debit: input.total, credit: 0 },
      { accountCode: "4000", debit: 0, credit: input.subtotal },
      ...(input.tax > 0 ? [{ accountCode: "2200", debit: 0, credit: input.tax }] : []),
      ...(input.tip > 0 ? [{ accountCode: "4100", debit: 0, credit: input.tip }] : []),
      ...(fee > 0 ? [
        { accountCode: "6700", debit: fee, credit: 0 },
        { accountCode: "2500", debit: 0, credit: fee },
      ] : []),
      ...(royalty > 0 ? [
        { accountCode: "5100", debit: royalty, credit: 0 },
        { accountCode: "2300", debit: 0, credit: royalty },
      ] : []),
    ],
    sourceSystem: "CONSUMER_NOTEBOOK",
    sourceEventId: input.sourceEventId,
    description: `Sale: ${input.items.map((i) => i.name).join(", ")}`,
    metadata: { orderId: input.orderId, cBeadId: input.cBeadId },
  });

  await db.insert(restaurantSales).values({
    restaurantId: input.restaurantId,
    journalEntryId: journalEntry.id,
    orderId: input.orderId ?? null,
    orderDate: journalEntry.timestamp,
    items: input.items,
    subtotal: String(input.subtotal),
    tax: String(input.tax),
    tip: String(input.tip),
    total: String(input.total),
    paymentMethod: (input.paymentMethod ?? "CARD") as typeof restaurantSales.$inferInsert["paymentMethod"],
    cBeadId: input.cBeadId ?? null,
    platformFee: String(fee),
    creatorRoyalty: String(royalty),
  });

  return journalEntry;
}

export async function recordExpense(input: {
  restaurantId: string;
  accountCode: string;
  vendor: string;
  description: string;
  amount: number;
  paymentMethod?: string;
  status?: string;
  isRecurring?: boolean;
  notes?: string;
  createdBy?: string;
}) {
  const creditAccount = input.status === "PENDING" ? "2000" : "1000";

  const journalEntry = await createJournalEntry({
    restaurantId: input.restaurantId,
    eventType: "EXPENSE",
    entries: [
      { accountCode: input.accountCode, debit: input.amount, credit: 0 },
      { accountCode: creditAccount, debit: 0, credit: input.amount },
    ],
    sourceSystem: "MANUAL",
    createdBy: input.createdBy ?? "operator",
    description: `${input.vendor}: ${input.description}`,
  });

  await db.insert(restaurantExpenses).values({
    restaurantId: input.restaurantId,
    journalEntryId: journalEntry.id,
    date: journalEntry.timestamp,
    accountCode: input.accountCode,
    vendor: input.vendor,
    description: input.description,
    amount: String(input.amount),
    paymentMethod: (input.paymentMethod ?? "CARD") as typeof restaurantExpenses.$inferInsert["paymentMethod"],
    status: (input.status ?? "PAID") as typeof restaurantExpenses.$inferInsert["status"],
    isRecurring: input.isRecurring ?? false,
    notes: input.notes ?? null,
    approvedBy: input.createdBy ?? "operator",
  });

  return journalEntry;
}

export async function recordPayroll(input: {
  restaurantId: string;
  employeeName: string;
  role: string;
  payPeriodStart: Date;
  payPeriodEnd: Date;
  grossPay: number;
  taxes: number;
  benefits: number;
  tipShare?: number;
  hoursWorked?: number;
  hourlyRate?: number;
}) {
  const netPay = input.grossPay - input.taxes - input.benefits;
  const tipShare = input.tipShare ?? 0;
  const totalCash = netPay + tipShare;

  const journalEntry = await createJournalEntry({
    restaurantId: input.restaurantId,
    eventType: "PAYROLL",
    entries: [
      { accountCode: "6000", debit: input.grossPay, credit: 0 },
      { accountCode: "6010", debit: input.taxes, credit: 0 },
      { accountCode: "6020", debit: input.benefits, credit: 0 },
      { accountCode: "1000", debit: 0, credit: totalCash },
      { accountCode: "2100", debit: 0, credit: input.taxes + input.benefits },
    ],
    sourceSystem: "PAYROLL_SYSTEM",
    description: `Payroll: ${input.employeeName} (${input.role})`,
  });

  await db.insert(payrollEntries).values({
    restaurantId: input.restaurantId,
    journalEntryId: journalEntry.id,
    employeeName: input.employeeName,
    role: input.role,
    payPeriodStart: input.payPeriodStart,
    payPeriodEnd: input.payPeriodEnd,
    grossPay: String(input.grossPay),
    taxes: String(input.taxes),
    benefits: String(input.benefits),
    netPay: String(netPay),
    tipShare: String(tipShare),
    hoursWorked: input.hoursWorked ? String(input.hoursWorked) : null,
    hourlyRate: input.hourlyRate ? String(input.hourlyRate) : null,
  });

  return journalEntry;
}

export async function recordRoyaltyAccrual(input: {
  restaurantId: string;
  creatorId: string;
  creatorName: string;
  recipeName: string;
  orderId?: string;
  grossRoyalty: number;
}) {
  const creatorPayout = input.grossRoyalty * 0.7;
  const rmintShare = input.grossRoyalty * 0.3;

  const journalEntry = await createJournalEntry({
    restaurantId: input.restaurantId,
    eventType: "ROYALTY_ACCRUAL",
    entries: [
      { accountCode: "5100", debit: input.grossRoyalty, credit: 0 },
      { accountCode: "2300", debit: 0, credit: input.grossRoyalty },
    ],
    sourceSystem: "CREATOR_NOTEBOOK",
    description: `Royalty accrual: ${input.recipeName} by ${input.creatorName}`,
    metadata: { orderId: input.orderId },
  });

  await db.insert(creatorRoyaltyEntries).values({
    restaurantId: input.restaurantId,
    journalEntryId: journalEntry.id,
    creatorId: input.creatorId,
    creatorName: input.creatorName,
    recipeName: input.recipeName,
    orderId: input.orderId ?? null,
    grossRoyalty: String(input.grossRoyalty),
    creatorPayout: String(creatorPayout),
    rmintShare: String(rmintShare),
    status: "ACCRUED",
  });

  return journalEntry;
}
