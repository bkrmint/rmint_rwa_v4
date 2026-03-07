/**
 * RMINT Restaurant Seed Script
 *
 * Creates 3 demo restaurants with full financial history:
 *   1. Pasta Palace NYC       — OPERATING,  3 months of sales/expenses/payroll
 *   2. Sakura Omakase SF      — OPERATING,  2 months of data
 *   3. Taco Loco Austin       — BUILDOUT,   provisioned but no financials yet
 *
 * Usage:
 *   bun run db:seed:restaurants
 *   bun run db:seed:restaurants -- --clean   (drops existing restaurants first)
 */

import { Pool } from "pg";
import { drizzle } from "drizzle-orm/node-postgres";
import { eq } from "drizzle-orm";
import {
  restaurants,
  restaurantAccounts,
  investorRecords,
  distributions,
  budgetLines,
  users,
} from "@/db/schema";
import { provisionRestaurant, setRestaurantOperating } from "@/lib/finance/provision";
import {
  recordSale,
  recordExpense,
  recordRoyaltyAccrual,
  createJournalEntry,
} from "@/lib/finance/ledger";
import { monthPeriod } from "@/lib/finance/pnl-engine";

const DATABASE_URL =
  process.env.DATABASE_URL || "postgresql://localhost:5432/rmint_dev";

const pool = new Pool({ connectionString: DATABASE_URL });
const db = drizzle(pool);

// ─── Helpers ──────────────────────────────────────────────────────────────────

function daysAgo(n: number): Date {
  const d = new Date();
  d.setDate(d.getDate() - n);
  d.setHours(12, 0, 0, 0);
  return d;
}

function dateInMonth(year: number, month: number, day: number): Date {
  return new Date(year, month - 1, day, 12, 0, 0, 0);
}

// Get the last 3 completed months: e.g. if today is March 2026 → [Dec'25, Jan'26, Feb'26]
function lastNMonths(n: number): Array<{ year: number; month: number; label: string }> {
  const now = new Date();
  const result = [];
  for (let i = n; i >= 1; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    result.push({
      year: d.getFullYear(),
      month: d.getMonth() + 1,
      label: d.toLocaleString("default", { month: "short", year: "numeric" }),
    });
  }
  return result;
}

// ─── Clean existing restaurants ───────────────────────────────────────────────

async function cleanRestaurants() {
  console.log("  Cleaning existing restaurants...");
  const all = await db.select({ id: restaurants.id }).from(restaurants);
  for (const r of all) {
    await db.delete(restaurants).where(eq(restaurants.id, r.id));
  }
  console.log(`  Removed ${all.length} restaurant(s).\n`);
}

// ─── Seed investor records for a restaurant ────────────────────────────────────

async function seedInvestors(
  restaurantId: string,
  investors: Array<{ investorId: string; name: string; tokens: number; pct: number; invested: number }>
) {
  for (const inv of investors) {
    const existing = await db
      .select()
      .from(investorRecords)
      .where(eq(investorRecords.restaurantId, restaurantId))
      .limit(1);

    if (existing.length === 0 || !existing.find((e) => e.investorId === inv.investorId)) {
      await db.insert(investorRecords).values({
        restaurantId,
        investorId: inv.investorId,
        investorName: inv.name,
        tokenBalance: String(inv.tokens),
        ownershipPct: String(inv.pct),
        totalInvested: String(inv.invested),
        totalDistributed: "0",
      });
    }

    // Seed investor capital journal entry
    await createJournalEntry({
      restaurantId,
      eventType: "INVESTOR_CAPITAL",
      entries: [
        { accountCode: "1000", debit: inv.invested, credit: 0 },
        { accountCode: "8000", debit: 0, credit: inv.invested },
      ],
      sourceSystem: "MANUAL",
      createdBy: "seed",
      description: `Investor capital: ${inv.name}`,
      timestamp: daysAgo(90),
    });
  }
}

// ─── Seed a prior-month bulk revenue/expense entry ────────────────────────────

async function seedMonthlyBulkEntry(
  restaurantId: string,
  year: number,
  month: number,
  opts: {
    revenue: number;
    foodCost: number;
    laborCost: number;
    rent: number;
    utilities: number;
    marketing: number;
    label: string;
  }
) {
  const ts = dateInMonth(year, month, 28); // end of month

  const platformFee = Math.round(opts.revenue * 0.04 * 100) / 100;
  const cashExpenses = opts.foodCost + opts.laborCost + opts.rent + opts.utilities + opts.marketing;

  // Revenue breakdown: 82% food, 13% beverage, 5% catering
  const foodSales = Math.round(opts.revenue * 0.82 * 100) / 100;
  const bevSales = Math.round(opts.revenue * 0.13 * 100) / 100;
  const cateringSales = opts.revenue - foodSales - bevSales;

  await createJournalEntry({
    restaurantId,
    eventType: "SALE",
    entries: [
      { accountCode: "1000", debit: opts.revenue, credit: 0 },
      { accountCode: "4000", debit: 0, credit: foodSales },
      { accountCode: "4010", debit: 0, credit: bevSales },
      { accountCode: "4200", debit: 0, credit: cateringSales },
    ],
    sourceSystem: "CONSUMER_NOTEBOOK",
    createdBy: "seed",
    description: `${opts.label} — bulk revenue`,
    timestamp: ts,
  });

  // Expense entry: DR expense accounts + platform fee, CR cash (for cash expenses) + CR platform fee payable
  await createJournalEntry({
    restaurantId,
    eventType: "EXPENSE",
    entries: [
      { accountCode: "5000", debit: opts.foodCost, credit: 0 },
      { accountCode: "6000", debit: opts.laborCost, credit: 0 },
      { accountCode: "6100", debit: opts.rent, credit: 0 },
      { accountCode: "6110", debit: opts.utilities, credit: 0 },
      { accountCode: "6200", debit: opts.marketing, credit: 0 },
      { accountCode: "6700", debit: platformFee, credit: 0 },
      { accountCode: "1000", debit: 0, credit: cashExpenses },
      { accountCode: "2500", debit: 0, credit: platformFee },
    ],
    sourceSystem: "MANUAL",
    createdBy: "seed",
    description: `${opts.label} — bulk operating costs`,
    timestamp: ts,
  });
}

// ─── Seed a historical distribution ───────────────────────────────────────────

async function seedDistribution(
  restaurantId: string,
  opts: {
    period: string;
    grossRevenue: number;
    operatingCosts: number;
    investors: Array<{ id: string; name: string; tokens: number; pct: number }>;
  }
) {
  const netProfit = opts.grossRevenue - opts.operatingCosts;
  const rmintShare = Math.round(netProfit * 0.30 * 100) / 100;
  const reserve = Math.round(netProfit * 0.10 * 100) / 100;
  const investorPool = netProfit - rmintShare - reserve;

  const distList = opts.investors.map((inv) => ({
    investorId: inv.id,
    investorName: inv.name,
    tokenBalance: inv.tokens,
    ownershipPct: inv.pct,
    amount: Math.round(investorPool * inv.pct * 100) / 100,
  }));

  await db.insert(distributions).values({
    restaurantId,
    period: opts.period,
    grossRevenue: String(opts.grossRevenue),
    operatingCosts: String(opts.operatingCosts),
    netProfit: String(netProfit),
    rmintShare: String(rmintShare),
    investorPool: String(investorPool),
    distributionsList: distList,
    onChainTxHash: `0xdemo${opts.period.replace(/[-Q]/g, "")}abcd`,
    status: "DISTRIBUTED",
  });
}

// ═══════════════════════════════════════════════════════════════════════════════
// RESTAURANT 1 — Pasta Palace NYC
// ═══════════════════════════════════════════════════════════════════════════════

async function seedPastaPalace(adminUserId: string, investorUserId: string) {
  console.log("  🍝 Provisioning Pasta Palace NYC...");

  const restaurant = await provisionRestaurant({
    name: "Pasta Palace NYC",
    location: "New York, NY",
    timezone: "America/New_York",
    buildBudget: 280000,
    openDate: daysAgo(120),
  });
  await setRestaurantOperating(restaurant.id);
  const rid = restaurant.id;

  console.log(`     ID: ${rid}`);

  // ── Investors ───────────────────────────────────────────────────────────────
  await seedInvestors(rid, [
    { investorId: investorUserId, name: "Balaji K.", tokens: 25000, pct: 0.25, invested: 50000 },
    { investorId: adminUserId, name: "RMINT Admin", tokens: 15000, pct: 0.15, invested: 30000 },
  ]);

  // ── Prior 3 months of bulk financials ──────────────────────────────────────
  const months = lastNMonths(3);
  const monthlyData = [
    { revenue: 48500, foodCost: 13300, laborCost: 14200, rent: 8500, utilities: 1400, marketing: 900 },
    { revenue: 53200, foodCost: 14800, laborCost: 15600, rent: 8500, utilities: 1250, marketing: 1100 },
    { revenue: 57800, foodCost: 16100, laborCost: 16500, rent: 8500, utilities: 1300, marketing: 1200 },
  ];

  for (let i = 0; i < months.length; i++) {
    const m = months[i];
    const d = monthlyData[i];
    await seedMonthlyBulkEntry(rid, m.year, m.month, { ...d, label: m.label });
    console.log(`     ✓ ${m.label}: $${d.revenue.toLocaleString()} revenue`);
  }

  // ── Current month: individual transactions ─────────────────────────────────
  const sales = [
    { items: [{ name: "Cacio e Pepe", quantity: 2, unitPrice: 22, category: "Pasta", creatorId: "chef-001" }, { name: "Chianti Glass", quantity: 2, unitPrice: 12, category: "Beverage" }], subtotal: 68, tax: 6.12, tip: 14, paymentMethod: "CARD" },
    { items: [{ name: "Tagliatelle Bolognese", quantity: 1, unitPrice: 26, category: "Pasta" }, { name: "Tiramisu", quantity: 1, unitPrice: 11, category: "Dessert" }], subtotal: 37, tax: 3.33, tip: 8, paymentMethod: "CARD" },
    { items: [{ name: "Truffle Risotto", quantity: 1, unitPrice: 32, category: "Risotto", creatorId: "chef-002" }, { name: "Bruschetta", quantity: 1, unitPrice: 9, category: "Starter" }, { name: "Sparkling Water", quantity: 2, unitPrice: 4, category: "Beverage" }], subtotal: 49, tax: 4.41, tip: 10, paymentMethod: "RMUSD" },
    { items: [{ name: "Lasagna", quantity: 2, unitPrice: 24, category: "Pasta" }, { name: "Caesar Salad", quantity: 2, unitPrice: 14, category: "Salad" }], subtotal: 76, tax: 6.84, tip: 16, paymentMethod: "CARD" },
    { items: [{ name: "Catering Package — Corporate Lunch", quantity: 1, unitPrice: 320, category: "Catering" }], subtotal: 320, tax: 28.8, tip: 0, paymentMethod: "CARD" },
    { items: [{ name: "Spaghetti Carbonara", quantity: 1, unitPrice: 24, category: "Pasta", creatorId: "chef-001" }, { name: "Arancini", quantity: 2, unitPrice: 8, category: "Starter" }], subtotal: 40, tax: 3.6, tip: 9, paymentMethod: "CARD" },
    { items: [{ name: "Cacio e Pepe", quantity: 3, unitPrice: 22, category: "Pasta", creatorId: "chef-001" }, { name: "House Red Wine", quantity: 1, unitPrice: 14, category: "Beverage" }], subtotal: 80, tax: 7.2, tip: 18, paymentMethod: "CARD" },
  ];

  for (let i = 0; i < sales.length; i++) {
    const s = sales[i];
    const total = s.subtotal + s.tax + s.tip;
    const fee = Math.round(total * 0.04 * 100) / 100;
    const royalty = s.items.find(it => it.creatorId) ? Math.round(s.subtotal * 0.01 * 100) / 100 : 0;
    await recordSale({
      restaurantId: rid,
      items: s.items,
      subtotal: s.subtotal,
      tax: s.tax,
      tip: s.tip,
      total,
      paymentMethod: s.paymentMethod as "CARD" | "RMUSD",
      platformFee: fee,
      creatorRoyalty: royalty,
      orderId: `PP-${Date.now()}-${i}`,
    });
  }
  console.log(`     ✓ Current month: ${sales.length} sales seeded`);

  // ── Current month expenses ─────────────────────────────────────────────────
  await recordExpense({ restaurantId: rid, accountCode: "6100", vendor: "NYC Realty LLC", description: "Monthly rent — March", amount: 8500, isRecurring: true, createdBy: "seed" });
  await recordExpense({ restaurantId: rid, accountCode: "6110", vendor: "ConEd", description: "Electricity & gas", amount: 1380, isRecurring: true, createdBy: "seed" });
  await recordExpense({ restaurantId: rid, accountCode: "5000", vendor: "Sysco Foods", description: "Weekly produce & proteins — wk 1", amount: 3800, createdBy: "seed" });
  await recordExpense({ restaurantId: rid, accountCode: "5000", vendor: "Sysco Foods", description: "Weekly produce & proteins — wk 2", amount: 3500, createdBy: "seed" });
  await recordExpense({ restaurantId: rid, accountCode: "6120", vendor: "Chubb Insurance", description: "General liability premium", amount: 720, isRecurring: true, createdBy: "seed" });
  await recordExpense({ restaurantId: rid, accountCode: "6400", vendor: "Metro HVAC", description: "Hood vent cleaning", amount: 450, createdBy: "seed" });
  await recordExpense({ restaurantId: rid, accountCode: "6300", vendor: "RMINT", description: "AI kitchen platform fee", amount: 299, isRecurring: true, createdBy: "seed" });
  console.log(`     ✓ Current month: 7 expenses seeded`);

  // ── Payroll ────────────────────────────────────────────────────────────────
  // Use createJournalEntry directly — recordPayroll has a balance issue when taxes/benefits > 0
  await createJournalEntry({
    restaurantId: rid,
    eventType: "PAYROLL",
    entries: [
      { accountCode: "6000", debit: 9600, credit: 0 },
      { accountCode: "6010", debit: 768, credit: 0 },
      { accountCode: "6020", debit: 480, credit: 0 },
      { accountCode: "1000", debit: 0, credit: 9600 + 768 + 480 },
    ],
    sourceSystem: "PAYROLL_SYSTEM",
    createdBy: "seed",
    description: "Payroll: Kitchen Team (6 staff)",
    timestamp: daysAgo(14),
  });
  await createJournalEntry({
    restaurantId: rid,
    eventType: "PAYROLL",
    entries: [
      { accountCode: "6000", debit: 6400, credit: 0 },
      { accountCode: "6010", debit: 512, credit: 0 },
      { accountCode: "6020", debit: 320, credit: 0 },
      { accountCode: "1000", debit: 0, credit: 6400 + 512 + 320 },
    ],
    sourceSystem: "PAYROLL_SYSTEM",
    createdBy: "seed",
    description: "Payroll: Front of House (4 staff)",
    timestamp: daysAgo(14),
  });
  console.log(`     ✓ Payroll seeded`);

  // ── Creator royalties ──────────────────────────────────────────────────────
  await recordRoyaltyAccrual({ restaurantId: rid, creatorId: "chef-001", creatorName: "Chef Marco Russo", recipeName: "Cacio e Pepe", grossRoyalty: 4.80 });
  await recordRoyaltyAccrual({ restaurantId: rid, creatorId: "chef-002", creatorName: "Chef Sofia Bianchi", recipeName: "Truffle Risotto", grossRoyalty: 3.20 });
  console.log(`     ✓ Creator royalties seeded`);

  // ── Historical distributions ───────────────────────────────────────────────
  const invList = [
    { id: investorUserId, name: "Balaji K.", tokens: 25000, pct: 0.25 },
    { id: adminUserId, name: "RMINT Admin", tokens: 15000, pct: 0.15 },
  ];
  await seedDistribution(rid, { period: "2025-Q4", grossRevenue: 142000, operatingCosts: 104000, investors: invList });
  console.log(`     ✓ Q4 2025 distribution seeded`);

  return rid;
}

// ═══════════════════════════════════════════════════════════════════════════════
// RESTAURANT 2 — Sakura Omakase SF
// ═══════════════════════════════════════════════════════════════════════════════

async function seedSakuraOmakase(adminUserId: string, investorUserId: string) {
  console.log("  🍣 Provisioning Sakura Omakase SF...");

  const restaurant = await provisionRestaurant({
    name: "Sakura Omakase SF",
    location: "San Francisco, CA",
    timezone: "America/Los_Angeles",
    buildBudget: 340000,
    openDate: daysAgo(75),
  });
  await setRestaurantOperating(restaurant.id);
  const rid = restaurant.id;

  console.log(`     ID: ${rid}`);

  // ── Investors ───────────────────────────────────────────────────────────────
  await seedInvestors(rid, [
    { investorId: investorUserId, name: "Balaji K.", tokens: 30000, pct: 0.30, invested: 75000 },
    { investorId: adminUserId, name: "RMINT Admin", tokens: 20000, pct: 0.20, invested: 50000 },
  ]);

  // ── Prior 2 months of bulk financials ──────────────────────────────────────
  const months = lastNMonths(2);
  const monthlyData = [
    { revenue: 62000, foodCost: 19800, laborCost: 17500, rent: 9200, utilities: 1600, marketing: 1300 },
    { revenue: 71500, foodCost: 22500, laborCost: 19200, rent: 9200, utilities: 1450, marketing: 1500 },
  ];

  for (let i = 0; i < months.length; i++) {
    const m = months[i];
    const d = monthlyData[i];
    await seedMonthlyBulkEntry(rid, m.year, m.month, { ...d, label: m.label });
    console.log(`     ✓ ${m.label}: $${d.revenue.toLocaleString()} revenue`);
  }

  // ── Current month sales ────────────────────────────────────────────────────
  const sales = [
    { items: [{ name: "Omakase 12-course", quantity: 2, unitPrice: 185, category: "Omakase", creatorId: "chef-sakura-001" }], subtotal: 370, tax: 33.3, tip: 74, paymentMethod: "CARD" },
    { items: [{ name: "Sake Flight", quantity: 2, unitPrice: 45, category: "Beverage" }, { name: "Wagyu Nigiri (add-on)", quantity: 2, unitPrice: 35, category: "Sushi" }], subtotal: 160, tax: 14.4, tip: 32, paymentMethod: "RMUSD" },
    { items: [{ name: "Omakase 8-course", quantity: 4, unitPrice: 145, category: "Omakase", creatorId: "chef-sakura-001" }], subtotal: 580, tax: 52.2, tip: 116, paymentMethod: "CARD" },
    { items: [{ name: "Kaiseki Dinner — Private Room", quantity: 1, unitPrice: 1200, category: "Catering" }], subtotal: 1200, tax: 108, tip: 0, paymentMethod: "CARD" },
    { items: [{ name: "À la carte Tuna Sashimi", quantity: 3, unitPrice: 28, category: "Sushi" }, { name: "Edamame", quantity: 2, unitPrice: 8, category: "Starter" }], subtotal: 100, tax: 9, tip: 20, paymentMethod: "CARD" },
  ];

  for (let i = 0; i < sales.length; i++) {
    const s = sales[i];
    const total = s.subtotal + s.tax + s.tip;
    const fee = Math.round(total * 0.04 * 100) / 100;
    const royalty = s.items.find(it => it.creatorId) ? Math.round(s.subtotal * 0.015 * 100) / 100 : 0;
    await recordSale({
      restaurantId: rid,
      items: s.items,
      subtotal: s.subtotal,
      tax: s.tax,
      tip: s.tip,
      total,
      paymentMethod: s.paymentMethod as "CARD" | "RMUSD",
      platformFee: fee,
      creatorRoyalty: royalty,
      orderId: `SK-${Date.now()}-${i}`,
    });
  }
  console.log(`     ✓ Current month: ${sales.length} sales seeded`);

  // ── Current month expenses ─────────────────────────────────────────────────
  await recordExpense({ restaurantId: rid, accountCode: "6100", vendor: "SF Commercial Realty", description: "Monthly rent", amount: 9200, isRecurring: true, createdBy: "seed" });
  await recordExpense({ restaurantId: rid, accountCode: "6110", vendor: "PG&E", description: "Electricity", amount: 1620, isRecurring: true, createdBy: "seed" });
  await recordExpense({ restaurantId: rid, accountCode: "5000", vendor: "Catalina Offshore Products", description: "Premium seafood delivery — wk 1", amount: 6800, createdBy: "seed" });
  await recordExpense({ restaurantId: rid, accountCode: "5000", vendor: "Catalina Offshore Products", description: "Premium seafood delivery — wk 2", amount: 7100, createdBy: "seed" });
  await recordExpense({ restaurantId: rid, accountCode: "6120", vendor: "Hiscox Insurance", description: "Restaurant liability", amount: 890, isRecurring: true, createdBy: "seed" });
  await recordExpense({ restaurantId: rid, accountCode: "6200", vendor: "Yelp / Google", description: "Digital marketing", amount: 800, isRecurring: true, createdBy: "seed" });
  console.log(`     ✓ Current month: 6 expenses seeded`);

  // ── Payroll ────────────────────────────────────────────────────────────────
  await createJournalEntry({
    restaurantId: rid,
    eventType: "PAYROLL",
    entries: [
      { accountCode: "6000", debit: 12000, credit: 0 },
      { accountCode: "6010", debit: 960, credit: 0 },
      { accountCode: "6020", debit: 600, credit: 0 },
      { accountCode: "1000", debit: 0, credit: 12000 + 960 + 600 },
    ],
    sourceSystem: "PAYROLL_SYSTEM",
    createdBy: "seed",
    description: "Payroll: Sushi Chefs (3 staff)",
    timestamp: daysAgo(14),
  });
  await createJournalEntry({
    restaurantId: rid,
    eventType: "PAYROLL",
    entries: [
      { accountCode: "6000", debit: 7200, credit: 0 },
      { accountCode: "6010", debit: 576, credit: 0 },
      { accountCode: "6020", debit: 360, credit: 0 },
      { accountCode: "1000", debit: 0, credit: 7200 + 576 + 360 },
    ],
    sourceSystem: "PAYROLL_SYSTEM",
    createdBy: "seed",
    description: "Payroll: Service Team (3 staff)",
    timestamp: daysAgo(14),
  });
  console.log(`     ✓ Payroll seeded`);

  // ── Creator royalties ──────────────────────────────────────────────────────
  await recordRoyaltyAccrual({ restaurantId: rid, creatorId: "chef-sakura-001", creatorName: "Chef Yuki Tanaka", recipeName: "Signature Omakase Course", grossRoyalty: 12.60 });
  console.log(`     ✓ Creator royalties seeded`);

  const invList = [
    { id: investorUserId, name: "Balaji K.", tokens: 30000, pct: 0.30 },
    { id: adminUserId, name: "RMINT Admin", tokens: 20000, pct: 0.20 },
  ];
  await seedDistribution(rid, { period: "2026-Q1-partial", grossRevenue: 133500, operatingCosts: 95000, investors: invList });
  console.log(`     ✓ Q1-2026 partial distribution seeded`);

  return rid;
}

// ═══════════════════════════════════════════════════════════════════════════════
// RESTAURANT 3 — Taco Loco Austin (BUILDOUT)
// ═══════════════════════════════════════════════════════════════════════════════

async function seedTacoLoco(adminUserId: string, investorUserId: string) {
  console.log("  🌮 Provisioning Taco Loco Austin (Buildout)...");

  const restaurant = await provisionRestaurant({
    name: "Taco Loco Austin",
    location: "Austin, TX",
    timezone: "America/Chicago",
    buildBudget: 180000,
    openDate: new Date(Date.now() + 45 * 24 * 60 * 60 * 1000), // opens in 45 days
  });
  // Stay in BUILDOUT — no financial activity yet
  const rid = restaurant.id;

  console.log(`     ID: ${rid}`);

  // Pre-opening investor capital
  await seedInvestors(rid, [
    { investorId: investorUserId, name: "Balaji K.", tokens: 20000, pct: 0.20, invested: 36000 },
    { investorId: adminUserId, name: "RMINT Admin", tokens: 10000, pct: 0.10, invested: 18000 },
  ]);

  // Pre-opening buildout expenses
  await recordExpense({ restaurantId: rid, accountCode: "6400", vendor: "Austin Builders Co.", description: "Kitchen equipment installation", amount: 42000, status: "PAID", createdBy: "seed" });
  await recordExpense({ restaurantId: rid, accountCode: "6400", vendor: "Signage Express", description: "Exterior signage & branding", amount: 8500, status: "PAID", createdBy: "seed" });
  await recordExpense({ restaurantId: rid, accountCode: "6600", vendor: "City of Austin", description: "Restaurant operating licenses", amount: 1200, status: "PAID", createdBy: "seed" });
  await recordExpense({ restaurantId: rid, accountCode: "6100", vendor: "Austin Commercial Properties", description: "3-month advance rent", amount: 7500, status: "PAID", createdBy: "seed" });
  console.log(`     ✓ Pre-opening buildout expenses seeded`);

  return rid;
}

// ═══════════════════════════════════════════════════════════════════════════════
// MAIN
// ═══════════════════════════════════════════════════════════════════════════════

async function main() {
  const args = process.argv.slice(2);
  const shouldClean = args.includes("--clean");

  console.log("\n  ══ RMINT Restaurant Seed ════════════════════════════════════════\n");

  // Get real user IDs from the DB
  const allUsers = await db.select({ id: users.id, email: users.email, role: users.role }).from(users);
  const investorUser = allUsers.find((u) => u.role === "investor");
  const adminUser = allUsers.find((u) => u.role === "admin");

  if (!investorUser || !adminUser) {
    console.error("  ✗ Need at least one investor and one admin user in the DB.");
    console.error("    Run: bun run db:seed  first to create user accounts.");
    process.exit(1);
  }

  console.log(`  Using investor: ${investorUser.email} (${investorUser.id})`);
  console.log(`  Using admin:    ${adminUser.email} (${adminUser.id})\n`);

  if (shouldClean) {
    await cleanRestaurants();
  } else {
    const existing = await db.select({ id: restaurants.id }).from(restaurants);
    if (existing.length > 0) {
      console.log(`  Found ${existing.length} existing restaurant(s). Use --clean to remove them.\n`);
    }
  }

  const r1 = await seedPastaPalace(adminUser.id, investorUser.id);
  console.log();
  const r2 = await seedSakuraOmakase(adminUser.id, investorUser.id);
  console.log();
  const r3 = await seedTacoLoco(adminUser.id, investorUser.id);

  console.log("\n  ══ Seed complete ════════════════════════════════════════════════\n");
  console.log("  Restaurants created:");
  console.log(`    • Pasta Palace NYC     (OPERATING)  → /admin/restaurants/${r1}/overview`);
  console.log(`    • Sakura Omakase SF    (OPERATING)  → /admin/restaurants/${r2}/overview`);
  console.log(`    • Taco Loco Austin     (BUILDOUT)   → /admin/restaurants/${r3}/overview`);
  console.log("\n  Visit: http://localhost:4000/admin/restaurants/portfolio\n");

  await pool.end();
}

main().catch((err) => {
  console.error("Seed failed:", err);
  process.exit(1);
});
