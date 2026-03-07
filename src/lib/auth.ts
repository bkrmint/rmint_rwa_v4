import { db } from "@/db";
import { users, kycSubmissions } from "@/db/schema";
import { eq } from "drizzle-orm";
import type { NextRequest } from "next/server";

export function extractWalletFromAlchemyState(cookieValue: string): string | null {
  try {
    const decoded = decodeURIComponent(cookieValue);
    const state = JSON.parse(decoded);

    // The alchemy-account-state cookie contains serialized account state.
    // The structure nests the connected account address within it.
    // We try known paths where the address may appear.
    if (state?.accountAddress) return state.accountAddress;
    if (state?.address) return state.address;

    // Walk the object looking for an Ethereum address pattern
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

export async function createUser(data: {
  walletAddress: string;
  email?: string;
  eoaAddress?: string;
  role?: "pending" | "investor" | "chef" | "admin" | "compliance" | "godmode";
}) {
  const result = await db
    .insert(users)
    .values({
      walletAddress: data.walletAddress.toLowerCase(),
      email: data.email,
      eoaAddress: data.eoaAddress?.toLowerCase(),
      role: data.role ?? "pending",
      kycStatus: "none",
      status: "onboarding",
    })
    .returning();
  return result[0];
}

export async function getWalletFromRequest(request: NextRequest): Promise<string | null> {
  const walletFromHeader = request.headers.get("x-wallet-address");
  if (walletFromHeader) return walletFromHeader;

  const alchemyState = request.cookies.get("alchemy-account-state")?.value;
  if (!alchemyState) return null;

  return extractWalletFromAlchemyState(alchemyState);
}

export async function getAuthenticatedUser(request: NextRequest) {
  const walletAddress = await getWalletFromRequest(request);
  if (!walletAddress) return null;

  return getUserByWallet(walletAddress);
}

export async function getUserKycStatus(userId: string) {
  const result = await db
    .select()
    .from(kycSubmissions)
    .where(eq(kycSubmissions.userId, userId))
    .limit(1);
  return result[0] ?? null;
}
