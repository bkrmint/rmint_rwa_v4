import { Elysia, t } from "elysia";
import { db } from "@/db";
import { users } from "@/db/schema";
import { eq } from "drizzle-orm";
import { verifySignedValue } from "@/lib/cookies";

const VALID_ROLES = [
  "investor",
  "chef",
  "admin",
  "compliance",
  "godmode",
] as const;

export const adminRoutes = new Elysia({ prefix: "/admin" }).post(
  "/promote",
  async ({ body, request, set }) => {
    const isDev = process.env.NODE_ENV === "development";
    if (!isDev) {
      const cookieHeader = request.headers.get("cookie") || "";
      const cookies = Object.fromEntries(
        cookieHeader.split(";").map((c) => {
          const [key, ...rest] = c.trim().split("=");
          return [key, rest.join("=")];
        })
      );
      const signedRole = cookies["rmint-platform-role"];
      const callerRole = signedRole ? verifySignedValue(signedRole) : null;
      if (callerRole !== "admin" && callerRole !== "godmode") {
        set.status = 403;
        return { error: "Forbidden" };
      }
    }

    const { walletAddress, role } = body;

    if (!VALID_ROLES.includes(role as (typeof VALID_ROLES)[number])) {
      set.status = 400;
      return {
        error: `Invalid role. Must be one of: ${VALID_ROLES.join(", ")}`,
      };
    }

    const result = await db
      .update(users)
      .set({ role: role as (typeof VALID_ROLES)[number], status: "active", updatedAt: new Date() })
      .where(eq(users.walletAddress, walletAddress.toLowerCase()))
      .returning();

    if (result.length === 0) {
      set.status = 404;
      return { error: "User not found with that wallet address" };
    }

    return {
      success: true,
      user: {
        id: result[0].id,
        walletAddress: result[0].walletAddress,
        role: result[0].role,
        status: result[0].status,
      },
    };
  },
  {
    body: t.Object({
      walletAddress: t.String(),
      role: t.String(),
    }),
  }
);
