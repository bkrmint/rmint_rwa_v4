/**
 * Seeds PostgreSQL with synthetic investor persona data for E2E tests.
 *
 * Usage:
 *   bun run tests/data/seed-investors.ts
 *   bun run tests/data/seed-investors.ts --clean   (delete test personas first)
 *
 * Requires PostgreSQL running (docker-compose up) and migrations applied.
 */

import { eq } from "drizzle-orm";
import { drizzle } from "drizzle-orm/node-postgres";
import { Pool } from "pg";
import { bankAccounts, kycSubmissions, users } from "../../src/db/schema";
import { INVESTOR_PERSONAS, type InvestorPersona } from "./investor-personas";

const DATABASE_URL =
  process.env.DATABASE_URL || "postgresql://rmint:rmint@localhost:5432/rmint_dev";

function buildKycSubmittedData(persona: InvestorPersona) {
  return {
    firstName: persona.identity.firstName,
    lastName: persona.identity.lastName,
    email: persona.identity.email,
    phone: persona.identity.phone,
    ssn: persona.identity.ssn,
    dateOfBirth: persona.identity.dateOfBirth,
    address: {
      street_number: persona.country.streetAddress.split(" ")[0],
      route: persona.country.streetAddress,
      locality: persona.country.city,
      administrative_area_level_1: persona.country.state ?? "",
      postal_code: persona.country.zipCode,
      country: persona.country.name,
      formatted_address: `${persona.country.streetAddress}, ${persona.country.city}, ${persona.country.state ?? ""} ${persona.country.zipCode}, ${persona.country.name}`,
    },
  };
}

function kycOutcomeToSubmissionStatus(outcome: string) {
  switch (outcome) {
    case "approved":
      return "approved" as const;
    case "rejected":
      return "rejected" as const;
    case "blacklisted":
      return "pending_review" as const;
    default:
      return "not_started" as const;
  }
}

function kycOutcomeToUserKycStatus(outcome: string) {
  switch (outcome) {
    case "approved":
      return "approved" as const;
    case "rejected":
      return "rejected" as const;
    case "blacklisted":
      return "submitted" as const;
    default:
      return "none" as const;
  }
}

async function cleanTestPersonas(db: ReturnType<typeof drizzle>) {
  console.log("  Cleaning existing test personas...\n");
  for (const persona of INVESTOR_PERSONAS) {
    const wallet = persona.walletAddress.toLowerCase();
    const existing = await db.select().from(users).where(eq(users.walletAddress, wallet)).limit(1);

    if (existing.length > 0) {
      const userId = existing[0].id;
      await db.delete(bankAccounts).where(eq(bankAccounts.userId, userId));
      await db.delete(kycSubmissions).where(eq(kycSubmissions.userId, userId));
      await db.delete(users).where(eq(users.id, userId));
      console.log(`    Removed: ${persona.id} (${wallet})`);
    }
  }
  console.log("");
}

async function seedPersona(db: ReturnType<typeof drizzle>, persona: InvestorPersona) {
  const wallet = persona.walletAddress.toLowerCase();

  const existing = await db.select().from(users).where(eq(users.walletAddress, wallet)).limit(1);

  if (existing.length > 0) {
    console.log(`  Skipping ${persona.id} — already exists`);
    return;
  }

  const userKycStatus = kycOutcomeToUserKycStatus(persona.kyc.expectedOutcome);
  const userStatus = persona.kyc.expectedOutcome === "approved" ? "active" : "onboarding";

  const [insertedUser] = await db
    .insert(users)
    .values({
      walletAddress: wallet,
      email: persona.identity.email,
      firstName: persona.identity.firstName,
      lastName: persona.identity.lastName,
      phone: persona.identity.phone,
      role: "investor",
      kycStatus: userKycStatus,
      status: userStatus as "active" | "onboarding",
    })
    .returning({ id: users.id });

  const userId = insertedUser.id;

  const submissionStatus = kycOutcomeToSubmissionStatus(persona.kyc.expectedOutcome);
  const submittedData = buildKycSubmittedData(persona);
  const isOnChain = persona.kyc.expectedOutcome === "approved" && persona.onChain.registerIdentity;

  await db.insert(kycSubmissions).values({
    userId,
    status: submissionStatus,
    submittedData,
    rejectionReason: persona.kyc.rejectionReason ?? null,
    submittedAt: new Date(),
    reviewedAt: persona.kyc.expectedOutcome !== "blacklisted" ? new Date() : null,
    onChainRegistered: isOnChain,
    countryCode: persona.country.code,
  });

  await db.insert(bankAccounts).values({
    userId,
    bankName: persona.bank.name,
    accountNickname: `${persona.identity.firstName}'s ${persona.bank.name}`,
    lastFour: persona.bank.lastFour,
    status: persona.bank.expectedStatus,
  });

  console.log(
    `  Seeded: ${persona.id.padEnd(20)} | ${persona.identity.firstName} ${persona.identity.lastName} | ${persona.country.code} | KYC: ${persona.kyc.expectedOutcome}`,
  );
}

async function main() {
  const pool = new Pool({ connectionString: DATABASE_URL });
  const db = drizzle(pool);
  const args = process.argv.slice(2);
  const shouldClean = args.includes("--clean");

  console.log("\n  ── RMINT Investor Persona Seeder ──────────────────────────\n");

  if (shouldClean) {
    await cleanTestPersonas(db);
  }

  console.log(`  Seeding ${INVESTOR_PERSONAS.length} investor personas...\n`);

  for (const persona of INVESTOR_PERSONAS) {
    await seedPersona(db, persona);
  }

  console.log(`\n  Done. ${INVESTOR_PERSONAS.length} personas ready for E2E testing.\n`);
  console.log("  ── Persona Summary ───────────────────────────────────────\n");
  console.log(
    "  " +
      "ID".padEnd(22) +
      "COUNTRY".padEnd(8) +
      "KYC".padEnd(14) +
      "BANK".padEnd(20) +
      "PURCHASE",
  );
  console.log(`  ${"─".repeat(78)}`);

  for (const p of INVESTOR_PERSONAS) {
    const purchaseStr = p.purchase
      ? `$${p.purchase.amountUSDC.toLocaleString()}${p.purchase.expectsRefund ? " (refund)" : ""}`
      : "—";
    console.log(
      "  " +
        p.id.padEnd(22) +
        p.country.code.padEnd(8) +
        p.kyc.expectedOutcome.padEnd(14) +
        `${p.bank.name} (${p.bank.method})`.padEnd(20) +
        purchaseStr,
    );
  }

  console.log("");
  await pool.end();
}

main().catch((err) => {
  console.error("Seed failed:", err);
  process.exit(1);
});
