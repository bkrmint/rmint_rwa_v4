import { Elysia, t } from "elysia";
import { db } from "@/db";
import {
  bankTransactions,
  bankAccounts,
  stripeCustomers,
  stripePaymentMethods,
  stripePaymentIntents,
} from "@/db/schema";
import { eq, and, desc } from "drizzle-orm";
import { randomUUID } from "node:crypto";
import { authPlugin } from "./auth.plugin";
import { getStripe, createPaymentIntent } from "@/lib/stripe";

export const bankTransactionRoutes = new Elysia({
  prefix: "/bank-transactions",
})
  .use(authPlugin)
  .get("/", async ({ user }) => {
    const transactions = await db
      .select({
        id: bankTransactions.id,
        type: bankTransactions.type,
        amount: bankTransactions.amount,
        currency: bankTransactions.currency,
        status: bankTransactions.status,
        reference: bankTransactions.reference,
        createdAt: bankTransactions.createdAt,
        bankName: bankAccounts.bankName,
        lastFour: bankAccounts.lastFour,
      })
      .from(bankTransactions)
      .leftJoin(
        bankAccounts,
        eq(bankTransactions.bankAccountId, bankAccounts.id)
      )
      .where(eq(bankTransactions.userId, user.id))
      .orderBy(desc(bankTransactions.createdAt))
      .limit(50);

    return { transactions };
  })
  .post(
    "/deposit",
    async ({ user, body, set }) => {
      const { bankAccountId, amount } = body;

      const [account] = await db
        .select()
        .from(bankAccounts)
        .where(
          and(
            eq(bankAccounts.id, bankAccountId),
            eq(bankAccounts.userId, user.id)
          )
        )
        .limit(1);

      if (!account) {
        set.status = 404;
        return { error: "Bank account not found" };
      }

      if (account.status !== "verified") {
        set.status = 400;
        return { error: "Bank account must be verified before depositing" };
      }

      const reference = `DEP-${randomUUID().slice(0, 8).toUpperCase()}`;
      let stripePaymentIntentId: string | null = null;
      let status: "pending" | "processing" = "pending";

      const stripe = getStripe();
      if (stripe) {
        const [spm] = await db
          .select()
          .from(stripePaymentMethods)
          .where(eq(stripePaymentMethods.bankAccountId, account.id))
          .limit(1);

        if (spm) {
          const [sc] = await db
            .select()
            .from(stripeCustomers)
            .where(eq(stripeCustomers.userId, user.id))
            .limit(1);

          if (sc) {
            const paymentIntent = await createPaymentIntent(
              stripe,
              sc.stripeCustomerId,
              spm.stripePaymentMethodId,
              Number(amount),
              reference
            );
            stripePaymentIntentId = paymentIntent.id;
            status = "processing";
          }
        }
      }

      const [transaction] = await db
        .insert(bankTransactions)
        .values({
          userId: user.id,
          bankAccountId: account.id,
          type: "deposit",
          amount: String(amount),
          currency: "USD",
          status,
          reference,
        })
        .returning();

      if (stripePaymentIntentId) {
        await db.insert(stripePaymentIntents).values({
          bankTransactionId: transaction.id,
          stripePaymentIntentId,
          providerStatus: "processing",
        });
      }

      set.status = 201;
      return { transaction };
    },
    {
      body: t.Object({
        bankAccountId: t.String(),
        amount: t.Number({ minimum: 0.01 }),
      }),
    }
  );
