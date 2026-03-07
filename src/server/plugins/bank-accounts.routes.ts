import { Elysia, t } from "elysia";
import { db } from "@/db";
import { bankAccounts, stripeCustomers, stripePaymentMethods } from "@/db/schema";
import { eq, and } from "drizzle-orm";
import { authPlugin } from "./auth.plugin";
import {
  getStripe,
  getOrCreateStripeCustomer,
  createSetupIntent,
} from "@/lib/stripe";

async function getOrCreateLocalStripeCustomer(userId: string, email?: string | null) {
  const stripe = getStripe();
  if (!stripe) return null;

  const [existing] = await db
    .select()
    .from(stripeCustomers)
    .where(eq(stripeCustomers.userId, userId))
    .limit(1);

  if (existing) return existing.stripeCustomerId;

  const customerId = await getOrCreateStripeCustomer(stripe, userId, email);

  await db.insert(stripeCustomers).values({
    userId,
    stripeCustomerId: customerId,
  });

  return customerId;
}

export const bankAccountRoutes = new Elysia({ prefix: "/bank-accounts" })
  .use(authPlugin)
  .get("/", async ({ user }) => {
    const accounts = await db
      .select()
      .from(bankAccounts)
      .where(eq(bankAccounts.userId, user.id))
      .orderBy(bankAccounts.createdAt);
    return { accounts };
  })
  .post(
    "/",
    async ({ user, body, set }) => {
      const [account] = await db
        .insert(bankAccounts)
        .values({
          userId: user.id,
          bankName: body.bankName,
          accountNickname: body.accountNickname || null,
          lastFour: body.lastFour.slice(-4),
          status: body.stripePaymentMethodId ? "verified" : "pending",
        })
        .returning();

      if (body.stripePaymentMethodId) {
        await db.insert(stripePaymentMethods).values({
          bankAccountId: account.id,
          stripePaymentMethodId: body.stripePaymentMethodId,
          stripeSetupIntentId: body.stripeSetupIntentId || null,
          providerStatus: "succeeded",
        });
      }

      set.status = 201;
      return { account };
    },
    {
      body: t.Object({
        bankName: t.String(),
        lastFour: t.String(),
        accountNickname: t.Optional(t.String()),
        stripePaymentMethodId: t.Optional(t.String()),
        stripeSetupIntentId: t.Optional(t.String()),
      }),
    }
  )
  .delete(
    "/:id",
    async ({ user, params, set }) => {
      const [account] = await db
        .select()
        .from(bankAccounts)
        .where(
          and(
            eq(bankAccounts.id, params.id),
            eq(bankAccounts.userId, user.id)
          )
        )
        .limit(1);

      if (!account) {
        set.status = 404;
        return { error: "Bank account not found" };
      }

      await db
        .update(bankAccounts)
        .set({ status: "removed", updatedAt: new Date() })
        .where(eq(bankAccounts.id, params.id));

      return { success: true };
    },
    { params: t.Object({ id: t.String() }) }
  )
  .post(
    "/:id/verify",
    async ({ user, params, set }) => {
      const [account] = await db
        .select()
        .from(bankAccounts)
        .where(
          and(
            eq(bankAccounts.id, params.id),
            eq(bankAccounts.userId, user.id)
          )
        )
        .limit(1);

      if (!account) {
        set.status = 404;
        return { error: "Bank account not found" };
      }

      if (account.status !== "pending") {
        set.status = 400;
        return { error: "Only pending accounts can be verified" };
      }

      const [updated] = await db
        .update(bankAccounts)
        .set({ status: "verified", updatedAt: new Date() })
        .where(eq(bankAccounts.id, params.id))
        .returning();

      return { account: updated };
    },
    { params: t.Object({ id: t.String() }) }
  )
  .post("/setup-intent", async ({ user, set }) => {
    const stripe = getStripe();
    if (!stripe) {
      set.status = 503;
      return {
        error: "Stripe is not configured. Set STRIPE_SECRET_KEY in .env.local",
      };
    }

    const customerId = await getOrCreateLocalStripeCustomer(user.id, user.email);
    if (!customerId) {
      set.status = 503;
      return { error: "Failed to create Stripe customer" };
    }

    const setupIntent = await createSetupIntent(stripe, customerId);
    return { clientSecret: setupIntent.client_secret, customerId };
  });
