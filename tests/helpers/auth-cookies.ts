import { createHmac } from "node:crypto";
import type { BrowserContext } from "@playwright/test";

const DEV_COOKIE_SECRET =
  "rmint-dev-secret-change-in-production-abc123";

export function signRole(role: string): string {
  const signature = createHmac("sha256", DEV_COOKIE_SECRET)
    .update(role)
    .digest("base64url");
  return `${role}.${signature}`;
}

export function buildAlchemyState(walletAddress: string): string {
  return encodeURIComponent(
    JSON.stringify({ accountAddress: walletAddress }),
  );
}

export type TestRole = "investor" | "admin" | "chef" | "godmode";

export async function injectAuth(
  context: BrowserContext,
  options: { role: TestRole; walletAddress: string },
) {
  const { role, walletAddress } = options;
  await context.addCookies([
    {
      name: "rmint-platform-role",
      value: signRole(role),
      domain: "localhost",
      path: "/",
      httpOnly: true,
      sameSite: "Lax",
    },
    {
      name: "alchemy-account-state",
      value: buildAlchemyState(walletAddress),
      domain: "localhost",
      path: "/",
    },
  ]);
}

export async function clearAuth(context: BrowserContext) {
  await context.clearCookies();
}
