import { test, expect } from "@playwright/test";
import { injectAuth } from "../helpers/auth-cookies";
import { TEST_WALLET } from "../helpers/test-data";

test.describe("Role enforcement prevents cross-role access", () => {
  test("investor cannot access /admin", async ({ page, context }) => {
    await injectAuth(context, { role: "investor", walletAddress: TEST_WALLET });
    await page.goto("/admin/restaurants/portfolio", { waitUntil: "domcontentloaded" });
    await expect(page).toHaveURL(/\/auth\/login/);
  });

  test("investor cannot access /chef", async ({ page, context }) => {
    await injectAuth(context, { role: "investor", walletAddress: TEST_WALLET });
    await page.goto("/chef/profile/details", { waitUntil: "domcontentloaded" });
    await expect(page).toHaveURL(/\/auth\/login/);
  });

  test("chef cannot access /investor", async ({ page, context }) => {
    await injectAuth(context, { role: "chef", walletAddress: TEST_WALLET });
    await page.goto("/investor/profile/details", { waitUntil: "domcontentloaded" });
    await expect(page).toHaveURL(/\/auth\/login/);
  });

  test("chef cannot access /admin", async ({ page, context }) => {
    await injectAuth(context, { role: "chef", walletAddress: TEST_WALLET });
    await page.goto("/admin/restaurants/portfolio", { waitUntil: "domcontentloaded" });
    await expect(page).toHaveURL(/\/auth\/login/);
  });

  test("admin cannot access /investor", async ({ page, context }) => {
    await injectAuth(context, { role: "admin", walletAddress: TEST_WALLET });
    await page.goto("/investor/profile/details", { waitUntil: "domcontentloaded" });
    await expect(page).toHaveURL(/\/auth\/login/);
  });

  test("admin cannot access /chef", async ({ page, context }) => {
    await injectAuth(context, { role: "admin", walletAddress: TEST_WALLET });
    await page.goto("/chef/profile/details", { waitUntil: "domcontentloaded" });
    await expect(page).toHaveURL(/\/auth\/login/);
  });

  test("investor can access own routes", async ({ page, context }) => {
    await injectAuth(context, { role: "investor", walletAddress: TEST_WALLET });
    await page.goto("/investor/profile/details", { waitUntil: "domcontentloaded" });
    await expect(page).not.toHaveURL(/\/auth\/login/);
  });

  test("admin can access own routes", async ({ page, context }) => {
    await injectAuth(context, { role: "admin", walletAddress: TEST_WALLET });
    await page.goto("/admin/restaurants/portfolio", { waitUntil: "domcontentloaded" });
    await expect(page).not.toHaveURL(/\/auth\/login/);
  });

  test("chef can access own routes", async ({ page, context }) => {
    await injectAuth(context, { role: "chef", walletAddress: TEST_WALLET });
    await page.goto("/chef/profile/details", { waitUntil: "domcontentloaded" });
    await expect(page).not.toHaveURL(/\/auth\/login/);
  });
});
