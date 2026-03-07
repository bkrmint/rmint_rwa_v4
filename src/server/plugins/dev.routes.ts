import { eq } from "drizzle-orm";
import { Elysia, t } from "elysia";
import { db } from "@/db";
import { kycSubmissions, kycVerifications, users } from "@/db/schema";
import { signValue } from "@/lib/cookies";

const ROLE_CONFIG = {
  investor: {
    dashboard: "/investor/profile/details",
    email: "test-investor@rmint.dev",
  },
  chef: {
    dashboard: "/chef/profile/details",
    email: "test-chef@rmint.dev",
  },
  admin: {
    dashboard: "/admin/restaurants/portfolio",
    email: "test-admin@rmint.dev",
  },
  compliance: {
    dashboard: "/admin/restaurants/portfolio",
    email: "test-compliance@rmint.dev",
  },
  godmode: {
    dashboard: "/admin/restaurants/portfolio",
    email: "test-godmode@rmint.dev",
  },
} as const;

type TestRole = keyof typeof ROLE_CONFIG;

function testWalletForRole(role: string): string {
  const pad = role.padEnd(38, "0").substring(0, 38);
  return `0x${pad}ff`;
}

export const devRoutes = new Elysia({ prefix: "/dev" })
  .post(
    "/switch-role",
    async ({ body, set }) => {
      if (process.env.NODE_ENV !== "development") {
        set.status = 403;
        return { error: "Dev-only endpoint" };
      }

      const { role } = body;
      if (!(role in ROLE_CONFIG)) {
        set.status = 400;
        return {
          error: `Invalid role. Must be one of: ${Object.keys(ROLE_CONFIG).join(", ")}`,
        };
      }

      const typedRole = role as TestRole;
      const config = ROLE_CONFIG[typedRole];
      const walletAddress = testWalletForRole(typedRole);

      const existing = await db
        .select()
        .from(users)
        .where(eq(users.walletAddress, walletAddress))
        .limit(1);

      if (existing.length === 0) {
        await db.insert(users).values({
          walletAddress,
          email: config.email,
          role: typedRole,
          kycStatus: "approved",
          status: "active",
        });
      } else if (existing[0].role !== typedRole) {
        await db
          .update(users)
          .set({ role: typedRole, status: "active", updatedAt: new Date() })
          .where(eq(users.walletAddress, walletAddress));
      }

      const signedRole = signValue(typedRole);
      const alchemyState = encodeURIComponent(
        JSON.stringify({ address: walletAddress, type: "sca" }),
      );
      const maxAge = 30 * 24 * 60 * 60;

      set.headers["Set-Cookie"] = [
        `rmint-platform-role=${signedRole}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${maxAge}`,
        `alchemy-account-state=${alchemyState}; Path=/; SameSite=Lax; Max-Age=${maxAge}`,
      ].join(", ");

      return {
        success: true,
        role: typedRole,
        walletAddress,
        email: config.email,
        redirect: config.dashboard,
      };
    },
    {
      body: t.Object({
        role: t.String(),
      }),
    },
  )
  .post("/simulate-stripe-verification", async ({ request, set }) => {
    if (process.env.NODE_ENV !== "development") {
      set.status = 403;
      return { error: "Dev-only endpoint" };
    }

    const cookieHeader = request.headers.get("cookie") || "";
    const cookies = Object.fromEntries(
      cookieHeader.split(";").map((c) => {
        const [key, ...rest] = c.trim().split("=");
        return [key, rest.join("=")];
      }),
    );
    let walletAddress = request.headers.get("x-wallet-address");
    if (!walletAddress) {
      try {
        const s = cookies["alchemy-account-state"];
        if (s) {
          const state = JSON.parse(decodeURIComponent(s));
          walletAddress = state?.accountAddress || state?.address || null;
        }
      } catch {
        /* ignore */
      }
    }
    if (!walletAddress) {
      set.status = 401;
      return {
        error: "Not logged in. Set alchemy-account-state cookie or x-wallet-address header.",
      };
    }
    const user = await db
      .select()
      .from(users)
      .where(eq(users.walletAddress, walletAddress.toLowerCase()))
      .limit(1)
      .then((r) => r[0]);
    if (!user) {
      set.status = 401;
      return { error: "User not found" };
    }

    const [submission] = await db
      .select()
      .from(kycSubmissions)
      .where(eq(kycSubmissions.userId, user.id))
      .limit(1);

    if (!submission || submission.status !== "pending_review") {
      set.status = 400;
      return {
        error:
          "No KYC submission in pending_review. Submit KYC first, then use this to simulate the Stripe verified webhook.",
      };
    }

    const [verification] = await db
      .select()
      .from(kycVerifications)
      .where(eq(kycVerifications.kycSubmissionId, submission.id))
      .limit(1);

    if (verification) {
      await db
        .update(kycVerifications)
        .set({
          providerStatus: "verified",
          verifiedAt: new Date(),
          updatedAt: new Date(),
        })
        .where(eq(kycVerifications.id, verification.id));
    }

    await db
      .update(kycSubmissions)
      .set({ status: "approved", reviewedAt: new Date(), updatedAt: new Date() })
      .where(eq(kycSubmissions.id, submission.id));

    await db
      .update(users)
      .set({ kycStatus: "approved", updatedAt: new Date() })
      .where(eq(users.id, user.id));

    return {
      success: true,
      message:
        "Simulated identity.verification_session.verified. Refresh the KYC page to see Identity Verified.",
    };
  })
  .delete("/switch-role", ({ set }) => {
    if (process.env.NODE_ENV !== "development") {
      set.status = 403;
      return { error: "Dev-only endpoint" };
    }

    set.headers["Set-Cookie"] = [
      "rmint-platform-role=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0",
      "alchemy-account-state=; Path=/; SameSite=Lax; Max-Age=0",
    ].join(", ");

    return { success: true, message: "Cleared test cookies" };
  });
