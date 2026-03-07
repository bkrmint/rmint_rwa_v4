import { Elysia, t } from "elysia";
import { db } from "@/db";
import { linkedWallets } from "@/db/schema";
import { eq, and } from "drizzle-orm";
import { authPlugin } from "./auth.plugin";

export const walletRoutes = new Elysia({ prefix: "/wallets" })
  .use(authPlugin)
  .get("/linked", async ({ user }) => {
    const wallets = await db
      .select()
      .from(linkedWallets)
      .where(eq(linkedWallets.userId, user.id))
      .orderBy(linkedWallets.linkedAt);
    return { wallets };
  })
  .post(
    "/linked",
    async ({ user, body, set }) => {
      const { address, nickname, walletType, verificationSignature } = body;

      const existing = await db
        .select()
        .from(linkedWallets)
        .where(eq(linkedWallets.address, address.toLowerCase()))
        .limit(1);

      if (existing.length > 0) {
        set.status = 409;
        return { error: "This wallet is already linked" };
      }

      const [wallet] = await db
        .insert(linkedWallets)
        .values({
          userId: user.id,
          address: address.toLowerCase(),
          nickname: nickname || null,
          walletType: walletType || "other",
          verificationSignature,
        })
        .returning();

      set.status = 201;
      return { wallet };
    },
    {
      body: t.Object({
        address: t.String(),
        verificationSignature: t.String(),
        nickname: t.Optional(t.String()),
        walletType: t.Optional(
          t.Union([
            t.Literal("metamask"),
            t.Literal("walletconnect"),
            t.Literal("coinbase"),
            t.Literal("other"),
          ])
        ),
      }),
    }
  )
  .delete(
    "/linked/:id",
    async ({ user, params, set }) => {
      const [wallet] = await db
        .select()
        .from(linkedWallets)
        .where(
          and(
            eq(linkedWallets.id, params.id),
            eq(linkedWallets.userId, user.id)
          )
        )
        .limit(1);

      if (!wallet) {
        set.status = 404;
        return { error: "Linked wallet not found" };
      }

      await db.delete(linkedWallets).where(eq(linkedWallets.id, params.id));
      return { success: true };
    },
    { params: t.Object({ id: t.String() }) }
  );
