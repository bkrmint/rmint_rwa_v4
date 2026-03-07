import { Pool } from "pg";
import { drizzle } from "drizzle-orm/node-postgres";
import { users } from "./schema";
import { eq } from "drizzle-orm";

const DATABASE_URL = process.env.DATABASE_URL || "postgresql://localhost:5432/rmint_dev";

/*
 * ┌──────────────────────────────────────────────────────────────────┐
 * │  RMINT Database Seed                                            │
 * ├──────────────────────────────────────────────────────────────────┤
 * │                                                                  │
 * │  Usage:                                                         │
 * │    npm run db:seed                                              │
 * │    npm run db:seed -- --list     (list all users in DB)         │
 * │                                                                  │
 * │  This script:                                                   │
 * │  1. Creates placeholder admin/godmode accounts                  │
 * │  2. Prints instructions for real-account testing workflow       │
 * │                                                                  │
 * │  For quick role-switching (no real email needed):               │
 * │    Visit http://localhost:3000/dev/test-accounts                │
 * │                                                                  │
 * │  For real-account testing:                                      │
 * │    1. Log in via /auth/login with a real email                  │
 * │    2. Complete onboarding (pick any role)                       │
 * │    3. Promote via curl:                                         │
 * │       curl -X POST http://localhost:3000/api/admin/promote \    │
 * │         -H "Content-Type: application/json" \                   │
 * │         -d '{"walletAddress":"0x...","role":"admin"}'           │
 * │    4. Log out and back in — the new role cookie is set          │
 * │                                                                  │
 * └──────────────────────────────────────────────────────────────────┘
 */

const adminAccounts = [
  {
    walletAddress: "0x0000000000000000000000000000000000000001",
    email: "admin@rmint.io",
    role: "admin" as const,
  },
  {
    walletAddress: "0x0000000000000000000000000000000000000002",
    email: "godmode@rmint.io",
    role: "godmode" as const,
  },
];

async function listUsers() {
  const pool = new Pool({ connectionString: DATABASE_URL });
  const db = drizzle(pool);

  const allUsers = await db.select().from(users);

  if (allUsers.length === 0) {
    console.log("No users in database. Run `npm run db:seed` first.");
  } else {
    console.log(`\n  Found ${allUsers.length} user(s):\n`);
    console.log(
      "  " +
        "ROLE".padEnd(12) +
        "STATUS".padEnd(12) +
        "EMAIL".padEnd(30) +
        "WALLET"
    );
    console.log("  " + "-".repeat(80));
    for (const u of allUsers) {
      console.log(
        "  " +
          (u.role ?? "—").padEnd(12) +
          (u.status ?? "—").padEnd(12) +
          (u.email ?? "—").padEnd(30) +
          (u.walletAddress ?? "—")
      );
    }
  }

  console.log("");
  await pool.end();
}

async function seed() {
  const pool = new Pool({ connectionString: DATABASE_URL });
  const db = drizzle(pool);

  console.log("Seeding database...\n");

  for (const account of adminAccounts) {
    const existing = await db
      .select()
      .from(users)
      .where(eq(users.walletAddress, account.walletAddress.toLowerCase()))
      .limit(1);

    if (existing.length > 0) {
      console.log(`  Skipping ${account.email} — already exists`);
      continue;
    }

    await db.insert(users).values({
      walletAddress: account.walletAddress.toLowerCase(),
      email: account.email,
      role: account.role,
      kycStatus: "approved",
      status: "active",
    });
    console.log(`  Created ${account.role}: ${account.email} (${account.walletAddress})`);
  }

  console.log("\n  Seed complete.\n");

  console.log("  ── Quick Testing ──────────────────────────────────────────");
  console.log("  Visit:  http://localhost:3000/dev/test-accounts");
  console.log("  Switch between any role with one click (no email needed).\n");

  console.log("  ── Real Account Testing ──────────────────────────────────");
  console.log("  1. Log in via /auth/login with your real email");
  console.log("  2. Run `npm run db:seed -- --list` to see your wallet address");
  console.log("  3. Promote to any role:");
  console.log('     curl -X POST http://localhost:3000/api/admin/promote \\');
  console.log('       -H "Content-Type: application/json" \\');
  console.log('       -d \'{"walletAddress": "0x...", "role": "admin"}\'');
  console.log("  4. Log out and back in — done!\n");

  await pool.end();
}

const args = process.argv.slice(2);
if (args.includes("--list")) {
  listUsers().catch((err) => {
    console.error("List failed:", err);
    process.exit(1);
  });
} else {
  seed().catch((err) => {
    console.error("Seed failed:", err);
    process.exit(1);
  });
}
