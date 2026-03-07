import { Elysia, t } from "elysia";
import { db } from "@/db";
import { users } from "@/db/schema";
import { eq } from "drizzle-orm";
import { signValue } from "@/lib/cookies";
import { authPlugin } from "./auth.plugin";

export const userRoutes = new Elysia({ prefix: "/users" })
  .use(authPlugin)
  .put(
    "/me/profile",
    async ({ user, body, set }) => {
      const updateData: Record<string, unknown> = { updatedAt: new Date() };

      if (body.firstName !== undefined) updateData.firstName = body.firstName;
      if (body.lastName !== undefined) updateData.lastName = body.lastName;
      if (body.phone !== undefined) updateData.phone = body.phone;
      if (body.notifyInvestments !== undefined)
        updateData.notifyInvestments = body.notifyInvestments;
      if (body.notifyDividends !== undefined)
        updateData.notifyDividends = body.notifyDividends;
      if (body.notifyNewsletter !== undefined)
        updateData.notifyNewsletter = body.notifyNewsletter;

      const [updated] = await db
        .update(users)
        .set(updateData)
        .where(eq(users.id, user.id))
        .returning();

      const signed = signValue(updated.role);
      set.headers["Set-Cookie"] =
        `rmint-platform-role=${signed}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${30 * 24 * 60 * 60}`;

      return {
        success: true,
        user: {
          id: updated.id,
          walletAddress: updated.walletAddress,
          email: updated.email,
          firstName: updated.firstName,
          lastName: updated.lastName,
          phone: updated.phone,
          role: updated.role,
          kycStatus: updated.kycStatus,
          userStatus: updated.status,
          notifyInvestments: updated.notifyInvestments,
          notifyDividends: updated.notifyDividends,
          notifyNewsletter: updated.notifyNewsletter,
          createdAt: updated.createdAt,
        },
      };
    },
    {
      body: t.Object({
        firstName: t.Optional(t.String()),
        lastName: t.Optional(t.String()),
        phone: t.Optional(t.String()),
        notifyInvestments: t.Optional(t.Boolean()),
        notifyDividends: t.Optional(t.Boolean()),
        notifyNewsletter: t.Optional(t.Boolean()),
      }),
    }
  );
