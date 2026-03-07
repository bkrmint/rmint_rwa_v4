import { Elysia, t } from "elysia";
import { db } from "@/db";
import { users } from "@/db/schema";
import { eq } from "drizzle-orm";
import { signValue } from "@/lib/cookies";
import { getUserByWallet, getUserKycStatus } from "./auth.plugin";

function setRoleCookieHeaders(
  set: { headers: Record<string, string | string[] | undefined> },
  role: string,
  maxAge = 30 * 24 * 60 * 60
) {
  const signed = signValue(role);
  set.headers["Set-Cookie"] =
    `rmint-platform-role=${signed}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${maxAge}`;
}

function clearRoleCookieHeaders(set: {
  headers: Record<string, string | string[] | undefined>;
}) {
  set.headers["Set-Cookie"] =
    "rmint-platform-role=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0";
}

const WALLET_REGEX = /^0x[a-fA-F0-9]{40}$/;

export const authRoutes = new Elysia({ prefix: "/auth" })
  .post(
    "/register",
    async ({ body, set }) => {
      const { walletAddress, email, eoaAddress } = body;

      const existing = await getUserByWallet(walletAddress);
      if (existing) {
        setRoleCookieHeaders(set, existing.role);
        return {
          status: "existing" as const,
          user: {
            id: existing.id,
            walletAddress: existing.walletAddress,
            role: existing.role,
            kycStatus: existing.kycStatus,
            userStatus: existing.status,
          },
        };
      }

      const result = await db
        .insert(users)
        .values({
          walletAddress: walletAddress.toLowerCase(),
          email: email || undefined,
          eoaAddress: eoaAddress?.toLowerCase(),
          role: "pending",
          kycStatus: "none",
          status: "onboarding",
        })
        .returning();
      const newUser = result[0];

      set.status = 201;
      setRoleCookieHeaders(set, newUser.role);
      return {
        status: "new" as const,
        user: {
          id: newUser.id,
          walletAddress: newUser.walletAddress,
          role: newUser.role,
          kycStatus: newUser.kycStatus,
          userStatus: newUser.status,
        },
        redirect: "/onboarding",
      };
    },
    {
      body: t.Object({
        walletAddress: t.RegExp(WALLET_REGEX),
        email: t.Optional(t.String()),
        eoaAddress: t.Optional(t.String()),
      }),
    }
  )
  .get("/me", async ({ request, set }) => {
    const cookieHeader = request.headers.get("cookie") || "";
    const cookies = Object.fromEntries(
      cookieHeader.split(";").map((c) => {
        const [key, ...rest] = c.trim().split("=");
        return [key, rest.join("=")];
      })
    );

    const alchemyState = cookies["alchemy-account-state"];
    if (!alchemyState) {
      set.status = 401;
      clearRoleCookieHeaders(set);
      return { error: "Not authenticated" };
    }

    const walletFromHeader = request.headers.get("x-wallet-address");
    let walletAddress = walletFromHeader || null;
    if (!walletAddress && alchemyState) {
      try {
        const decoded = decodeURIComponent(alchemyState);
        const state = JSON.parse(decoded);
        walletAddress =
          state?.accountAddress ||
          state?.address ||
          JSON.stringify(state).match(/0x[a-fA-F0-9]{40}/)?.[0] ||
          null;
      } catch {
        walletAddress = null;
      }
    }

    if (!walletAddress) {
      set.status = 401;
      clearRoleCookieHeaders(set);
      return { error: "Not authenticated" };
    }

    const user = await getUserByWallet(walletAddress);
    if (!user) {
      set.status = 404;
      clearRoleCookieHeaders(set);
      return { error: "User not registered", walletAddress };
    }

    if (user.status === "banned" || user.status === "suspended") {
      set.status = 403;
      clearRoleCookieHeaders(set);
      return { error: `Account is ${user.status}` };
    }

    const kycSubmission = await getUserKycStatus(user.id);

    setRoleCookieHeaders(set, user.role);
    return {
      user: {
        id: user.id,
        walletAddress: user.walletAddress,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        phone: user.phone,
        role: user.role,
        kycStatus: user.kycStatus,
        userStatus: user.status,
        notifyInvestments: user.notifyInvestments,
        notifyDividends: user.notifyDividends,
        notifyNewsletter: user.notifyNewsletter,
        createdAt: user.createdAt,
        kycSubmission: kycSubmission
          ? {
              id: kycSubmission.id,
              status: kycSubmission.status,
              submittedAt: kycSubmission.submittedAt,
              reviewedAt: kycSubmission.reviewedAt,
              rejectionReason: kycSubmission.rejectionReason,
              onChainRegistered: kycSubmission.onChainRegistered,
            }
          : null,
      },
    };
  })
  .post("/logout", ({ set }) => {
    const cookieHeaders = [
      "rmint-platform-role=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0",
      "rmint-user-id=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0",
    ];
    set.headers["Set-Cookie"] = cookieHeaders.join(", ");
    return { success: true };
  })
  .post(
    "/onboarding",
    async ({ body, set }) => {
      const { walletAddress, role, email } = body;

      const existing = await db
        .select()
        .from(users)
        .where(eq(users.walletAddress, walletAddress.toLowerCase()))
        .limit(1);

      if (existing.length === 0) {
        set.status = 404;
        return { error: "User not found" };
      }

      const user = existing[0];
      if (user.status !== "onboarding" && user.role !== "pending") {
        set.status = 409;
        return { error: "User has already completed onboarding" };
      }

      const updated = await db
        .update(users)
        .set({
          role,
          status: "active",
          email: email || user.email,
          updatedAt: new Date(),
        })
        .where(eq(users.walletAddress, walletAddress.toLowerCase()))
        .returning();

      const updatedUser = updated[0];
      setRoleCookieHeaders(set, updatedUser.role);
      return {
        success: true,
        user: {
          id: updatedUser.id,
          walletAddress: updatedUser.walletAddress,
          role: updatedUser.role,
          kycStatus: updatedUser.kycStatus,
          userStatus: updatedUser.status,
        },
      };
    },
    {
      body: t.Object({
        walletAddress: t.String(),
        role: t.Union([t.Literal("investor"), t.Literal("chef"), t.Literal("admin")]),
        email: t.Optional(t.String()),
        fullName: t.Optional(t.String()),
      }),
    }
  );
