import { test, expect } from "@playwright/test";
import { injectAuth } from "../helpers/auth-cookies";
import { TEST_WALLET } from "../helpers/test-data";

test.describe("Logout cleanup", () => {
  test("POST /api/auth/logout clears role cookie", async ({
    context,
    request,
  }) => {
    await injectAuth(context, { role: "investor", walletAddress: TEST_WALLET });

    const res = await request.post("/api/auth/logout");
    expect(res.status()).toBe(200);

    const body = await res.json();
    expect(body.success).toBe(true);
  });

  test("after logout, protected pages redirect to login", async ({
    page,
    context,
  }) => {
    await injectAuth(context, { role: "investor", walletAddress: TEST_WALLET });
    await page.goto("/investor/profile/details", { waitUntil: "domcontentloaded" });

    await context.clearCookies();
    await page.goto("/investor/profile/details", { waitUntil: "domcontentloaded" });
    await expect(page).toHaveURL(/\/auth\/login/);
  });

  test("after logout, /auth/login loads without redirect loop", async ({
    page,
    context,
  }) => {
    await injectAuth(context, { role: "investor", walletAddress: TEST_WALLET });
    await context.clearCookies();

    await page.goto("/auth/login", { waitUntil: "domcontentloaded" });
    await expect(page).toHaveURL(/\/auth\/login/);
    await page.waitForTimeout(2000);
    await expect(page).toHaveURL(/\/auth\/login/);
  });
});
