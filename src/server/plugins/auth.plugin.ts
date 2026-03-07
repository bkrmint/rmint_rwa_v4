import { Elysia } from "elysia";
import { db } from "@/db";
import { users, kycSubmissions } from "@/db/schema";
import { eq } from "drizzle-orm";

function extractWalletFromAlchemyState(
  cookieValue: string
): string | null {
  try {
    const decoded = decodeURIComponent(cookieValue);
    const state = JSON.parse(decoded);
    if (state?.accountAddress) return state.accountAddress;
    if (state?.address) return state.address;
    const json = JSON.stringify(state);
    const match = json.match(/0x[a-fA-F0-9]{40}/);
    return match ? match[0] : null;
  } catch {
    return null;
  }
}

export async function getUserByWallet(walletAddress: string) {
  const result = await db
    .select()
    .from(users)
    .where(eq(users.walletAddress, walletAddress.toLowerCase()))
    .limit(1);
  return result[0] ?? null;
}

export async function getUserKycStatus(userId: string) {
  const result = await db
    .select()
    .from(kycSubmissions)
    .where(eq(kycSubmissions.userId, userId))
    .limit(1);
  return result[0] ?? null;
}

export const authPlugin = new Elysia({ name: "auth" }).derive(
  { as: "scoped" },
  async ({ request }) => {
    const cookieHeader = request.headers.get("cookie") || "";
    const cookies = Object.fromEntries(
      cookieHeader.split(";").map((c) => {
        const [key, ...rest] = c.trim().split("=");
        return [key, rest.join("=")];
      })
    );

    const walletFromHeader = request.headers.get("x-wallet-address");
    let walletAddress = walletFromHeader || null;

    if (!walletAddress) {
      const alchemyState = cookies["alchemy-account-state"];
      if (alchemyState) {
        walletAddress = extractWalletFromAlchemyState(alchemyState);
      }
    }

    if (!walletAddress) {
      throw new Error("UNAUTHORIZED");
    }

    const user = await getUserByWallet(walletAddress);
    if (!user) {
      throw new Error("UNAUTHORIZED");
    }

    return { user };
  }
);
