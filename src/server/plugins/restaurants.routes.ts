import { Elysia, t } from "elysia";
import { db } from "@/db";
import { restaurants, journalEntries } from "@/db/schema";
import { eq, desc } from "drizzle-orm";
import { authPlugin } from "./auth.plugin";
import { provisionRestaurant, setRestaurantOperating } from "@/lib/finance/provision";
import { computePnL, currentMonthPeriod, monthPeriod } from "@/lib/finance/pnl-engine";

export const restaurantsRoutes = new Elysia({ prefix: "/restaurants" })
  .use(authPlugin)

  // ─── Portfolio list with MTD stats ────────────────────────────────────────
  .get("/", async () => {
    const allRestaurants = await db
      .select()
      .from(restaurants)
      .orderBy(desc(restaurants.createdAt));

    const period = currentMonthPeriod();

    const withStats = await Promise.all(
      allRestaurants.map(async (r) => {
        if (r.status !== "OPERATING" && r.status !== "PAUSED") {
          return {
            ...r,
            revenue: 0,
            netProfit: 0,
            margin: 0,
            rmintFees: 0,
          };
        }
        const pnl = await computePnL(r.id, period);
        return {
          ...r,
          revenue: pnl.totalRevenue,
          netProfit: pnl.netProfit,
          margin: pnl.netMarginPct,
          rmintFees: pnl.rmintPlatformFee,
        };
      })
    );

    const totals = withStats.reduce(
      (acc, r) => ({
        totalRestaurants: acc.totalRestaurants + 1,
        operatingCount: acc.operatingCount + (r.status === "OPERATING" ? 1 : 0),
        revenue: acc.revenue + r.revenue,
        netProfit: acc.netProfit + r.netProfit,
        rmintFees: acc.rmintFees + r.rmintFees,
      }),
      { totalRestaurants: 0, operatingCount: 0, revenue: 0, netProfit: 0, rmintFees: 0 }
    );

    return { restaurants: withStats, totals };
  })

  // ─── Single restaurant ────────────────────────────────────────────────────
  .get(
    "/:id",
    async ({ params, set }) => {
      const [restaurant] = await db
        .select()
        .from(restaurants)
        .where(eq(restaurants.id, params.id))
        .limit(1);

      if (!restaurant) {
        set.status = 404;
        return { error: "Restaurant not found" };
      }

      const period = currentMonthPeriod();
      const pnl = await computePnL(restaurant.id, period);

      return { restaurant, pnl };
    },
    { params: t.Object({ id: t.String() }) }
  )

  // ─── Provision a new restaurant ────────────────────────────────────────────
  .post(
    "/",
    async ({ body, set }) => {
      const restaurant = await provisionRestaurant({
        name: body.name,
        location: body.location,
        timezone: body.timezone,
        buildBudget: body.buildBudget,
        openDate: body.openDate ? new Date(body.openDate) : undefined,
        onChainAddress: body.onChainAddress,
      });

      set.status = 201;
      return { restaurant };
    },
    {
      body: t.Object({
        name: t.String({ minLength: 1 }),
        location: t.String({ minLength: 1 }),
        timezone: t.Optional(t.String()),
        buildBudget: t.Optional(t.Number()),
        openDate: t.Optional(t.String()),
        onChainAddress: t.Optional(t.String()),
      }),
    }
  )

  // ─── Update restaurant status ─────────────────────────────────────────────
  .patch(
    "/:id/status",
    async ({ params, body, set }) => {
      const { id } = params;
      const { status } = body;

      const [restaurant] = await db
        .select({ id: restaurants.id })
        .from(restaurants)
        .where(eq(restaurants.id, id))
        .limit(1);

      if (!restaurant) {
        set.status = 404;
        return { error: "Restaurant not found" };
      }

      if (status === "OPERATING") {
        const updated = await setRestaurantOperating(id);
        return { restaurant: updated };
      }

      const [updated] = await db
        .update(restaurants)
        .set({ status: status as typeof restaurants.$inferInsert["status"], updatedAt: new Date() })
        .where(eq(restaurants.id, id))
        .returning();

      return { restaurant: updated };
    },
    {
      params: t.Object({ id: t.String() }),
      body: t.Object({
        status: t.Union([
          t.Literal("PROVISIONING"),
          t.Literal("BUILDOUT"),
          t.Literal("OPERATING"),
          t.Literal("PAUSED"),
          t.Literal("ARCHIVED"),
        ]),
      }),
    }
  )

  // ─── Network benchmarks ────────────────────────────────────────────────────
  .get("/network/benchmarks", async () => {
    const operatingRestaurants = await db
      .select()
      .from(restaurants)
      .where(eq(restaurants.status, "OPERATING"));

    const period = currentMonthPeriod();

    const benchmarks = await Promise.all(
      operatingRestaurants.map(async (r) => {
        const pnl = await computePnL(r.id, period);
        return {
          id: r.id,
          name: r.name,
          location: r.location,
          status: r.status,
          revenue: pnl.totalRevenue,
          netProfit: pnl.netProfit,
          foodCostPct: pnl.foodCostPct,
          laborCostPct: pnl.laborCostPct,
          primeCostPct: pnl.primeCostPct,
          occupancyPct: pnl.occupancyCostPct,
          netMarginPct: pnl.netMarginPct,
          rmintFeePct: pnl.totalRevenue > 0
            ? Math.round((pnl.rmintPlatformFee / pnl.totalRevenue) * 10000) / 100
            : 0,
        };
      })
    );

    return { benchmarks };
  })

  // ─── Network RMINT revenue trend ──────────────────────────────────────────
  .get(
    "/network/rmint-revenue",
    async ({ query }) => {
      const months = Math.min(parseInt(query.months ?? "6", 10), 12);
      const now = new Date();

      const allRestaurants = await db
        .select({ id: restaurants.id, name: restaurants.name, location: restaurants.location, status: restaurants.status })
        .from(restaurants);

      const trend = await Promise.all(
        Array.from({ length: months }, async (_, i) => {
          const d = new Date(now.getFullYear(), now.getMonth() - (months - 1 - i), 1);
          const period = monthPeriod(d.getFullYear(), d.getMonth() + 1);
          const monthLabel = d.toLocaleString("default", { month: "short", year: "2-digit" });

          const byRestaurant: Record<string, number> = {};
          let totalFees = 0;

          for (const r of allRestaurants) {
            const pnl = await computePnL(r.id, period);
            if (pnl.rmintPlatformFee > 0) {
              byRestaurant[r.name] = pnl.rmintPlatformFee;
              totalFees += pnl.rmintPlatformFee;
            }
          }

          return { month: monthLabel, totalFees, byRestaurant };
        })
      );

      // Lifetime totals per restaurant
      const lifetimeTotals = await Promise.all(
        allRestaurants.map(async (r) => {
          const allEntries = await db
            .select({ entries: journalEntries.entries })
            .from(journalEntries)
            .where(eq(journalEntries.restaurantId, r.id));

          let totalFees = 0;
          for (const je of allEntries) {
            const lines = je.entries as Array<{ accountCode: string; debit: number }>;
            for (const l of lines) {
              if (l.accountCode === "6700") totalFees += Number(l.debit);
            }
          }

          return { ...r, totalFees };
        })
      );

      return { trend, totals: lifetimeTotals };
    },
    {
      query: t.Object({ months: t.Optional(t.String()) }),
    }
  )

  // ─── Distribution queue (pending/approved across all restaurants) ─────────
  .get("/network/distributions", async () => {
    const allRestaurants = await db.select().from(restaurants);
    const restaurantMap: Record<string, { name: string; location: string }> = {};
    for (const r of allRestaurants) {
      restaurantMap[r.id] = { name: r.name, location: r.location };
    }

    const { distributions: distTable } = await import("@/db/schema");

    const queue = await db
      .select()
      .from(distTable)
      .where(
        eq(distTable.status, "COMPUTED")
      )
      .orderBy(desc(distTable.createdAt));

    const approved = await db
      .select()
      .from(distTable)
      .where(
        eq(distTable.status, "APPROVED")
      )
      .orderBy(desc(distTable.createdAt));

    const all = [...queue, ...approved].map((d) => ({
      ...d,
      restaurant: restaurantMap[d.restaurantId] ?? { name: "Unknown", location: "" },
    }));

    return { distributions: all };
  });
