// P&L Engine — computes profit & loss and key metrics from the ledger
// All numbers derive from the immutable journal entry stream

import { db } from "@/db";
import { journalEntries } from "@/db/schema";
import { eq, and, gte, lte } from "drizzle-orm";

export interface PnLPeriod {
  startDate: Date;
  endDate: Date;
}

export interface PnLStatement {
  period: PnLPeriod;

  foodSales: number;
  beverageSales: number;
  otherSales: number;
  cateringRevenue: number;
  tipsCollected: number;
  totalRevenue: number;

  foodCost: number;
  beverageCost: number;
  packagingSupplies: number;
  creatorRoyaltyPayouts: number;
  waste: number;
  totalCOGS: number;

  grossProfit: number;

  salariesWages: number;
  payrollTaxes: number;
  benefits: number;
  tipsPaidOut: number;
  rent: number;
  utilities: number;
  insurance: number;
  marketingLocal: number;
  marketingPlatform: number;
  technology: number;
  softwareSubscriptions: number;
  repairsMaintenance: number;
  professionalServices: number;
  licencesPermits: number;
  rmintPlatformFee: number;
  defiProtocolFees: number;
  miscellaneous: number;
  totalOpEx: number;

  netProfit: number;

  foodCostPct: number;
  laborCostPct: number;
  primeCostPct: number;
  occupancyCostPct: number;
  netMarginPct: number;
}

export async function computePnL(
  restaurantId: string,
  period: PnLPeriod
): Promise<PnLStatement> {
  const { startDate, endDate } = period;

  const entries = await db
    .select({ entries: journalEntries.entries })
    .from(journalEntries)
    .where(
      and(
        eq(journalEntries.restaurantId, restaurantId),
        gte(journalEntries.timestamp, startDate),
        lte(journalEntries.timestamp, endDate)
      )
    );

  const accountTotals: Record<string, { debit: number; credit: number }> = {};

  for (const je of entries) {
    const lines = je.entries as Array<{ accountCode: string; debit: number; credit: number }>;
    for (const line of lines) {
      if (!accountTotals[line.accountCode]) {
        accountTotals[line.accountCode] = { debit: 0, credit: 0 };
      }
      accountTotals[line.accountCode].debit += Number(line.debit);
      accountTotals[line.accountCode].credit += Number(line.credit);
    }
  }

  const credit = (code: string) => accountTotals[code]?.credit ?? 0;
  const debit = (code: string) => accountTotals[code]?.debit ?? 0;

  const foodSales = credit("4000");
  const beverageSales = credit("4010");
  const otherSales = credit("4020");
  const cateringRevenue = credit("4200");
  const tipsCollected = credit("4100");
  const totalRevenue = foodSales + beverageSales + otherSales + cateringRevenue;

  const foodCost = debit("5000");
  const beverageCost = debit("5010");
  const packagingSupplies = debit("5020");
  const creatorRoyaltyPayouts = debit("5100");
  const waste = debit("5200");
  const totalCOGS = foodCost + beverageCost + packagingSupplies + creatorRoyaltyPayouts + waste;

  const grossProfit = totalRevenue - totalCOGS;

  const salariesWages = debit("6000");
  const payrollTaxes = debit("6010");
  const benefits = debit("6020");
  const tipsPaidOut = debit("6030");
  const rent = debit("6100");
  const utilities = debit("6110");
  const insurance = debit("6120");
  const marketingLocal = debit("6200");
  const marketingPlatform = debit("6210");
  const technology = debit("6300");
  const softwareSubscriptions = debit("6310");
  const repairsMaintenance = debit("6400");
  const professionalServices = debit("6500");
  const licencesPermits = debit("6600");
  const rmintPlatformFee = debit("6700");
  const defiProtocolFees = debit("6800");
  const miscellaneous = debit("6900");

  const totalOpEx =
    salariesWages + payrollTaxes + benefits + tipsPaidOut +
    rent + utilities + insurance +
    marketingLocal + marketingPlatform +
    technology + softwareSubscriptions +
    repairsMaintenance + professionalServices + licencesPermits +
    rmintPlatformFee + defiProtocolFees + miscellaneous;

  const netProfit = grossProfit - totalOpEx;
  const totalLabor = salariesWages + payrollTaxes + benefits;
  const pct = (numerator: number, denominator: number) =>
    denominator === 0 ? 0 : Math.round((numerator / denominator) * 10000) / 100;

  return {
    period,
    foodSales, beverageSales, otherSales, cateringRevenue, tipsCollected, totalRevenue,
    foodCost, beverageCost, packagingSupplies, creatorRoyaltyPayouts, waste, totalCOGS,
    grossProfit,
    salariesWages, payrollTaxes, benefits, tipsPaidOut, rent, utilities, insurance,
    marketingLocal, marketingPlatform, technology, softwareSubscriptions,
    repairsMaintenance, professionalServices, licencesPermits,
    rmintPlatformFee, defiProtocolFees, miscellaneous, totalOpEx,
    netProfit,
    foodCostPct: pct(foodCost, foodSales),
    laborCostPct: pct(totalLabor, totalRevenue),
    primeCostPct: pct(foodCost + totalLabor, totalRevenue),
    occupancyCostPct: pct(rent + utilities, totalRevenue),
    netMarginPct: pct(netProfit, totalRevenue),
  };
}

export function currentMonthPeriod(): PnLPeriod {
  const now = new Date();
  const startDate = new Date(now.getFullYear(), now.getMonth(), 1, 0, 0, 0);
  const endDate = new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59);
  return { startDate, endDate };
}

export function todayPeriod(): PnLPeriod {
  const now = new Date();
  const startDate = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 0, 0, 0);
  const endDate = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 23, 59, 59);
  return { startDate, endDate };
}

export function monthPeriod(year: number, month: number): PnLPeriod {
  const startDate = new Date(year, month - 1, 1, 0, 0, 0);
  const endDate = new Date(year, month, 0, 23, 59, 59);
  return { startDate, endDate };
}
