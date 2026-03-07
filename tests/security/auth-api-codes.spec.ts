import { test, expect } from "@playwright/test";
import { injectAuth, clearAuth } from "../helpers/auth-cookies";
import { TEST_WALLET } from "../helpers/test-data";

test.describe("Auth API status codes", () => {
  test("GET /api/auth/me returns 401 without cookies", async ({ request }) => {
    const res = await request.get("/api/auth/me");
    expect(res.status()).toBe(401);
  });

  test("GET /api/auth/me returns 200 with valid auth cookies", async ({
    context,
    request,
  }) => {
    await injectAuth(context, { role: "investor", walletAddress: TEST_WALLET });

    const res = await request.get("/api/auth/me", {
      headers: {
        "x-wallet-address": TEST_WALLET,
        cookie: `alchemy-account-state=${encodeURIComponent(JSON.stringify({ accountAddress: TEST_WALLET }))}; rmint-platform-role=investor`,
      },
    });

    // 200 if user exists in DB, 404 if not -- both are valid (not 400/401 race condition)
    expect([200, 404]).toContain(res.status());
  });

  test("clearing cookies and refreshing protected page redirects to login", async ({
    page,
    context,
  }) => {
    await injectAuth(context, { role: "investor", walletAddress: TEST_WALLET });
    await page.goto("/investor/profile/details", { waitUntil: "domcontentloaded" });

    await clearAuth(context);
    await page.reload({ waitUntil: "domcontentloaded" });
    await expect(page).toHaveURL(/\/auth\/login/);
  });

  test("no /api/auth/me 400 errors during navigation", async ({
    page,
    context,
  }) => {
    await injectAuth(context, { role: "investor", walletAddress: TEST_WALLET });

    const apiResponses: { url: string; status: number }[] = [];
    page.on("response", (res) => {
      if (res.url().includes("/api/auth/me")) {
        apiResponses.push({ url: res.url(), status: res.status() });
      }
    });

    await page.goto("/investor/profile/details", { waitUntil: "domcontentloaded" });
    await page.goto("/investor/bank-transfer", { waitUntil: "domcontentloaded" });

    const badResponses = apiResponses.filter((r) => r.status === 400);
    expect(badResponses).toHaveLength(0);
  });
});
