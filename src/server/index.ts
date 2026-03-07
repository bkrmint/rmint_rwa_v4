import { swagger } from "@elysiajs/swagger";
import { Elysia } from "elysia";
import { adminRoutes } from "./plugins/admin.routes";
import { authRoutes } from "./plugins/auth.routes";
import { bankAccountRoutes } from "./plugins/bank-accounts.routes";
import { bankTransactionRoutes } from "./plugins/bank-transactions.routes";
import { devRoutes } from "./plugins/dev.routes";
import { kycRoutes } from "./plugins/kyc.routes";
import { tokenBalanceRoutes } from "./plugins/token-balances.routes";
import { userRoutes } from "./plugins/users.routes";
import { stripeWebhookRoutes } from "./plugins/stripe-webhooks.routes";
import { walletRoutes } from "./plugins/wallets.routes";
import { financeRoutes } from "./plugins/finance.routes";
import { restaurantsRoutes } from "./plugins/restaurants.routes";

export const app = new Elysia({ prefix: "/api" })
  .onError(({ code, error, set }) => {
    if (error.message === "UNAUTHORIZED") {
      set.status = 401;
      return { error: "Unauthorized" };
    }
    if (code === "VALIDATION") {
      set.status = 422;
      return { error: error.message };
    }
    if (code === "NOT_FOUND") {
      set.status = 404;
      return { error: "Not found" };
    }
    console.error("Unhandled error:", error);
    set.status = 500;
    return { error: "Internal server error" };
  })
  .use(
    swagger({
      documentation: {
        info: {
          title: "rmint RWA API",
          version: "1.0.0",
          description: "Real World Asset tokenization platform API",
        },
      },
    }),
  )
  .get("/health", () => ({
    status: "ok",
    timestamp: new Date().toISOString(),
  }))
  .use(authRoutes)
  .use(bankAccountRoutes)
  .use(bankTransactionRoutes)
  .use(kycRoutes)
  .use(walletRoutes)
  .use(userRoutes)
  .use(adminRoutes)
  .use(devRoutes)
  .use(tokenBalanceRoutes)
  .use(stripeWebhookRoutes)
  .use(financeRoutes)
  .use(restaurantsRoutes);

export type App = typeof app;
