// Restaurant provisioning — creates a full restaurant instance with
// chart of accounts, default budget lines, and initial config

import { db } from "@/db";
import {
  restaurants,
  restaurantAccounts,
  budgetLines,
} from "@/db/schema";
import { eq } from "drizzle-orm";
import { STANDARD_ACCOUNTS } from "./chart-of-accounts";

export interface ProvisionInput {
  name: string;
  location: string;
  timezone?: string;
  buildBudget?: number;
  openDate?: Date;
  onChainAddress?: string;
}

export async function provisionRestaurant(input: ProvisionInput) {
  const [restaurant] = await db
    .insert(restaurants)
    .values({
      name: input.name,
      location: input.location,
      timezone: input.timezone ?? "America/New_York",
      buildBudget: input.buildBudget ? String(input.buildBudget) : null,
      openDate: input.openDate ?? null,
      onChainAddress: input.onChainAddress ?? null,
      status: "BUILDOUT",
      rmintEquityShare: "0.3000",
      platformFeeRate: "0.0400",
      creatorRoyaltyPlatformShare: "0.3000",
      creatorPayoutShare: "0.7000",
    })
    .returning();

  await db.insert(restaurantAccounts).values(
    STANDARD_ACCOUNTS.map((acc) => ({
      restaurantId: restaurant.id,
      code: acc.code,
      name: acc.name,
      type: acc.type as typeof restaurantAccounts.$inferInsert["type"],
      parentCode: acc.parentCode ?? null,
      isSystem: true,
      isActive: true,
    }))
  );

  const today = new Date();
  const budgetStart = new Date(today.getFullYear(), today.getMonth(), 1);

  const defaultBudgets = [
    { accountCode: "6000", monthlyBudget: "20000" },
    { accountCode: "6100", monthlyBudget: "8000" },
    { accountCode: "6110", monthlyBudget: "1500" },
    { accountCode: "6120", monthlyBudget: "800" },
    { accountCode: "5000", monthlyBudget: "15000" },
    { accountCode: "6200", monthlyBudget: "1000" },
    { accountCode: "6400", monthlyBudget: "500" },
  ];

  await db.insert(budgetLines).values(
    defaultBudgets.map((b) => ({
      restaurantId: restaurant.id,
      accountCode: b.accountCode,
      monthlyBudget: b.monthlyBudget,
      startMonth: budgetStart,
      endMonth: null,
    }))
  );

  return restaurant;
}

export async function setRestaurantOperating(restaurantId: string) {
  const [updated] = await db
    .update(restaurants)
    .set({ status: "OPERATING", updatedAt: new Date() })
    .where(eq(restaurants.id, restaurantId))
    .returning();
  return updated;
}
