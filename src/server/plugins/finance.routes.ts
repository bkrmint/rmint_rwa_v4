import { Elysia, t } from "elysia";
import { db } from "@/db";
import {
  restaurants,
  restaurantAccounts,
  restaurantSales,
  restaurantExpenses,
  investorRecords,
  distributions,
  journalEntries,
} from "@/db/schema";
import { eq, desc, and, gte, lte, sum } from "drizzle-orm";
import { authPlugin } from "./auth.plugin";
import { recordSale, recordExpense } from "@/lib/finance/ledger";
import { computePnL, currentMonthPeriod, todayPeriod } from "@/lib/finance/pnl-engine";

export const financeRoutes = new Elysia({ prefix: "/finance" })
  .use(authPlugin)

  // ─── Daily / MTD summary ─────────────────────────────────────────────────
  .get(
    "/restaurants/:id/summary",
    async ({ params, set }) => {
      const { id } = params;
      const restaurant = await db
        .select()
        .from(restaurants)
        .where(eq(restaurants.id, id))
        .limit(1);

      if (!restaurant[0]) {
        set.status = 404;
        return { error: "Restaurant not found" };
      }

      const today = todayPeriod();
      const month = currentMonthPeriod();
      const [todayPnL, monthPnL] = await Promise.all([
        computePnL(id, today),
        computePnL(id, month),
      ]);

      const todaySales = await db
        .select()
        .from(restaurantSales)
        .where(
          and(
            eq(restaurantSales.restaurantId, id),
            gte(restaurantSales.orderDate, today.startDate),
            lte(restaurantSales.orderDate, today.endDate)
          )
        );

      return {
        today: {
          totalRevenue: todayPnL.totalRevenue,
          orderCount: todaySales.length,
          avgCheck: todaySales.length > 0 ? todayPnL.totalRevenue / todaySales.length : 0,
        },
        month: monthPnL,
      };
    },
    { params: t.Object({ id: t.String() }) }
  )

  // ─── P&L ──────────────────────────────────────────────────────────────────
  .get(
    "/restaurants/:id/pnl",
    async ({ params, query, set }) => {
      const { id } = params;
      const { year, month } = query;

      const restaurant = await db
        .select({ id: restaurants.id })
        .from(restaurants)
        .where(eq(restaurants.id, id))
        .limit(1);

      if (!restaurant[0]) {
        set.status = 404;
        return { error: "Restaurant not found" };
      }

      const now = new Date();
      const y = year ? parseInt(year) : now.getFullYear();
      const m = month ? parseInt(month) : now.getMonth() + 1;
      const startDate = new Date(y, m - 1, 1, 0, 0, 0);
      const endDate = new Date(y, m, 0, 23, 59, 59);

      const pnl = await computePnL(id, { startDate, endDate });
      return pnl;
    },
    {
      params: t.Object({ id: t.String() }),
      query: t.Object({
        year: t.Optional(t.String()),
        month: t.Optional(t.String()),
      }),
    }
  )

  // ─── Sales ────────────────────────────────────────────────────────────────
  .get(
    "/restaurants/:id/sales",
    async ({ params, query }) => {
      const { id } = params;
      const limit = Math.min(parseInt(query.limit ?? "100"), 500);

      const sales = await db
        .select()
        .from(restaurantSales)
        .where(eq(restaurantSales.restaurantId, id))
        .orderBy(desc(restaurantSales.orderDate))
        .limit(limit);

      return { sales };
    },
    {
      params: t.Object({ id: t.String() }),
      query: t.Object({ limit: t.Optional(t.String()) }),
    }
  )

  .post(
    "/restaurants/:id/sales",
    async ({ params, body, set }) => {
      const { id } = params;
      const restaurant = await db
        .select({ id: restaurants.id })
        .from(restaurants)
        .where(eq(restaurants.id, id))
        .limit(1);

      if (!restaurant[0]) {
        set.status = 404;
        return { error: "Restaurant not found" };
      }

      const taxRate = 0.0875;
      const platformFeeRate = 0.04;
      const subtotal = body.items.reduce((s: number, i: { quantity: number; unitPrice: number }) => s + i.quantity * i.unitPrice, 0);
      const tax = Math.round(subtotal * taxRate * 100) / 100;
      const tip = body.tip ?? 0;
      const total = subtotal + tax + tip;
      const platformFee = Math.round(subtotal * platformFeeRate * 100) / 100;

      const entry = await recordSale({
        restaurantId: id,
        items: body.items,
        subtotal,
        tax,
        tip,
        total,
        paymentMethod: body.paymentMethod ?? "CARD",
        platformFee,
      });

      set.status = 201;
      return { journalEntryId: entry.id, subtotal, tax, tip, total, platformFee };
    },
    {
      params: t.Object({ id: t.String() }),
      body: t.Object({
        items: t.Array(
          t.Object({
            name: t.String(),
            quantity: t.Number({ minimum: 1 }),
            unitPrice: t.Number({ minimum: 0 }),
            category: t.String(),
            creatorId: t.Optional(t.String()),
          })
        ),
        tip: t.Optional(t.Number({ minimum: 0 })),
        paymentMethod: t.Optional(t.String()),
      }),
    }
  )

  // ─── Expenses ─────────────────────────────────────────────────────────────
  .get(
    "/restaurants/:id/expenses",
    async ({ params, query }) => {
      const { id } = params;
      const limit = Math.min(parseInt(query.limit ?? "100"), 500);

      const expenses = await db
        .select()
        .from(restaurantExpenses)
        .where(eq(restaurantExpenses.restaurantId, id))
        .orderBy(desc(restaurantExpenses.date))
        .limit(limit);

      return { expenses };
    },
    {
      params: t.Object({ id: t.String() }),
      query: t.Object({ limit: t.Optional(t.String()) }),
    }
  )

  .post(
    "/restaurants/:id/expenses",
    async ({ params, body, user, set }) => {
      const { id } = params;
      const restaurant = await db
        .select({ id: restaurants.id })
        .from(restaurants)
        .where(eq(restaurants.id, id))
        .limit(1);

      if (!restaurant[0]) {
        set.status = 404;
        return { error: "Restaurant not found" };
      }

      const entry = await recordExpense({
        restaurantId: id,
        accountCode: body.accountCode,
        vendor: body.vendor,
        description: body.description,
        amount: body.amount,
        isRecurring: body.isRecurring ?? false,
        notes: body.notes,
        createdBy: user.id,
      });

      set.status = 201;
      return { journalEntryId: entry.id };
    },
    {
      params: t.Object({ id: t.String() }),
      body: t.Object({
        accountCode: t.String(),
        vendor: t.String({ minLength: 1 }),
        description: t.String({ minLength: 1 }),
        amount: t.Number({ minimum: 0.01 }),
        isRecurring: t.Optional(t.Boolean()),
        notes: t.Optional(t.String()),
      }),
    }
  )

  // ─── Accounts (chart of accounts) ─────────────────────────────────────────
  .get(
    "/restaurants/:id/accounts",
    async ({ params }) => {
      const accounts = await db
        .select()
        .from(restaurantAccounts)
        .where(
          and(
            eq(restaurantAccounts.restaurantId, params.id),
            eq(restaurantAccounts.isActive, true)
          )
        )
        .orderBy(restaurantAccounts.code);

      return { accounts };
    },
    { params: t.Object({ id: t.String() }) }
  )

  // ─── Investors ────────────────────────────────────────────────────────────
  .get(
    "/restaurants/:id/investors",
    async ({ params }) => {
      const investors = await db
        .select()
        .from(investorRecords)
        .where(eq(investorRecords.restaurantId, params.id))
        .orderBy(desc(investorRecords.ownershipPct));

      return { investors };
    },
    { params: t.Object({ id: t.String() }) }
  )

  .get(
    "/restaurants/:id/investors/:investorId",
    async ({ params, set }) => {
      const { id, investorId } = params;

      const [investor] = await db
        .select()
        .from(investorRecords)
        .where(
          and(
            eq(investorRecords.restaurantId, id),
            eq(investorRecords.investorId, investorId)
          )
        )
        .limit(1);

      if (!investor) {
        set.status = 404;
        return { error: "Investor not found" };
      }

      const distList = await db
        .select()
        .from(distributions)
        .where(eq(distributions.restaurantId, id))
        .orderBy(desc(distributions.createdAt));

      const totalInvested = Number(investor.totalInvested);
      const totalDistributed = Number(investor.totalDistributed);
      const roi = totalInvested > 0 ? ((totalDistributed - totalInvested) / totalInvested) * 100 : 0;

      // Rough annualised ROI (12 months)
      const annualizedRoi = roi;

      // 6-month revenue chart data
      const now = new Date();
      const chartData = await Promise.all(
        Array.from({ length: 6 }, (_, i) => {
          const d = new Date(now.getFullYear(), now.getMonth() - (5 - i), 1);
          return computePnL(id, {
            startDate: new Date(d.getFullYear(), d.getMonth(), 1),
            endDate: new Date(d.getFullYear(), d.getMonth() + 1, 0, 23, 59, 59),
          }).then((pnl) => ({
            month: d.toLocaleString("default", { month: "short" }),
            revenue: pnl.totalRevenue,
            netProfit: pnl.netProfit,
            margin: pnl.netMarginPct,
          }));
        })
      );

      return { investor, distributions: distList, roi, annualizedRoi, chartData };
    },
    { params: t.Object({ id: t.String(), investorId: t.String() }) }
  )

  // ─── Distributions ────────────────────────────────────────────────────────
  .get(
    "/restaurants/:id/distributions",
    async ({ params }) => {
      const distList = await db
        .select()
        .from(distributions)
        .where(eq(distributions.restaurantId, params.id))
        .orderBy(desc(distributions.createdAt));

      return { distributions: distList };
    },
    { params: t.Object({ id: t.String() }) }
  )

  .post(
    "/restaurants/:id/distributions/compute",
    async ({ params, body, set }) => {
      const { id } = params;

      const [restaurant] = await db
        .select()
        .from(restaurants)
        .where(eq(restaurants.id, id))
        .limit(1);

      if (!restaurant) {
        set.status = 404;
        return { error: "Restaurant not found" };
      }

      const { year, quarter } = body;
      const startMonth = (quarter - 1) * 3 + 1;
      const startDate = new Date(year, startMonth - 1, 1, 0, 0, 0);
      const endDate = new Date(year, startMonth + 2, 0, 23, 59, 59);

      const pnl = await computePnL(id, { startDate, endDate });
      const rmintShare = pnl.netProfit * Number(restaurant.rmintEquityShare);
      const reserve = pnl.netProfit * 0.1;
      const investorPool = Math.max(0, pnl.netProfit - rmintShare - reserve);

      const allInvestors = await db
        .select()
        .from(investorRecords)
        .where(eq(investorRecords.restaurantId, id));

      const totalOwnership = allInvestors.reduce((s, inv) => s + Number(inv.ownershipPct), 0);
      const distListData = allInvestors.map((inv) => ({
        investorId: inv.investorId,
        investorName: inv.investorName,
        amount: totalOwnership > 0 ? investorPool * (Number(inv.ownershipPct) / totalOwnership) : 0,
        ownershipPct: Number(inv.ownershipPct),
        tokenBalance: Number(inv.tokenBalance),
      }));

      const period = `${year}-Q${quarter}`;
      const [dist] = await db
        .insert(distributions)
        .values({
          restaurantId: id,
          period,
          grossRevenue: String(pnl.totalRevenue),
          operatingCosts: String(pnl.totalCOGS + pnl.totalOpEx),
          netProfit: String(pnl.netProfit),
          rmintShare: String(rmintShare),
          investorPool: String(investorPool),
          distributionsList: distListData,
          status: "COMPUTED",
        })
        .returning();

      set.status = 201;
      return { distribution: dist };
    },
    {
      params: t.Object({ id: t.String() }),
      body: t.Object({
        year: t.Number(),
        quarter: t.Number({ minimum: 1, maximum: 4 }),
      }),
    }
  )

  .post(
    "/restaurants/:id/distributions/:distId/approve",
    async ({ params, set }) => {
      const { distId } = params;

      const [dist] = await db
        .select()
        .from(distributions)
        .where(eq(distributions.id, distId))
        .limit(1);

      if (!dist) {
        set.status = 404;
        return { error: "Distribution not found" };
      }

      if (dist.status !== "COMPUTED") {
        set.status = 400;
        return { error: "Distribution must be in COMPUTED status to approve" };
      }

      const [updated] = await db
        .update(distributions)
        .set({ status: "APPROVED", updatedAt: new Date() })
        .where(eq(distributions.id, distId))
        .returning();

      return { distribution: updated };
    },
    { params: t.Object({ id: t.String(), distId: t.String() }) }
  )

  .post(
    "/restaurants/:id/distributions/:distId/mark-distributed",
    async ({ params, set }) => {
      const { distId } = params;

      const [dist] = await db
        .select()
        .from(distributions)
        .where(eq(distributions.id, distId))
        .limit(1);

      if (!dist) {
        set.status = 404;
        return { error: "Distribution not found" };
      }

      if (dist.status !== "APPROVED") {
        set.status = 400;
        return { error: "Distribution must be APPROVED to mark as distributed" };
      }

      const [updated] = await db
        .update(distributions)
        .set({ status: "DISTRIBUTED", updatedAt: new Date() })
        .where(eq(distributions.id, distId))
        .returning();

      return { distribution: updated };
    },
    { params: t.Object({ id: t.String(), distId: t.String() }) }
  )

  // ─── Journal entries (audit) ───────────────────────────────────────────────
  .get(
    "/restaurants/:id/journal",
    async ({ params, query }) => {
      const limit = Math.min(parseInt(query.limit ?? "50"), 200);

      const entries = await db
        .select()
        .from(journalEntries)
        .where(eq(journalEntries.restaurantId, params.id))
        .orderBy(desc(journalEntries.sequenceNumber))
        .limit(limit);

      return { entries };
    },
    {
      params: t.Object({ id: t.String() }),
      query: t.Object({ limit: t.Optional(t.String()) }),
    }
  );
