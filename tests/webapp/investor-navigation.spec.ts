import { expect } from "@playwright/test";
import { investorTest as test } from "../fixtures";
import { INVESTOR_ROUTES, CONSOLE_SPAM_PATTERNS } from "../helpers/test-data";
import { collectConsole, getCriticalErrors, hasSpam } from "../helpers/console-collector";

test.describe("Investor screen navigation", () => {
  for (const route of INVESTOR_ROUTES) {
    test(`${route} loads without redirect to login`, async ({
      authedPage,
    }) => {
      const entries = collectConsole(authedPage);

      await authedPage.goto(route, { waitUntil: "domcontentloaded" });

      await expect(authedPage).not.toHaveURL(/\/auth\/login/);

      const criticalErrors = getCriticalErrors(entries);
      expect(criticalErrors).toHaveLength(0);
    });
  }

  test("sidebar is visible on investor pages", async ({ authedPage }) => {
    await authedPage.goto("/investor/profile/details", { waitUntil: "domcontentloaded" });

    const sidebar = authedPage.locator("nav, [class*='sidebar'], aside").first();
    await expect(sidebar).toBeVisible({ timeout: 30_000 });
  });

  test("no console spam for LayoutClient or sidebar rendering", async ({
    authedPage,
  }) => {
    const entries = collectConsole(authedPage);

    await authedPage.goto("/investor/profile/details", { waitUntil: "domcontentloaded" });
    await authedPage.goto("/investor/bank-transfer", { waitUntil: "domcontentloaded" });

    const spam = hasSpam(entries, CONSOLE_SPAM_PATTERNS);
    expect(spam).toHaveLength(0);
  });

  test("/investor/profile/details renders page content", async ({
    authedPage,
  }) => {
    await authedPage.goto("/investor/profile/details", { waitUntil: "domcontentloaded" });

    await expect(authedPage).not.toHaveURL(/\/auth\/login/);
    const pageText = await authedPage.textContent("body");
    const hasProfileContent =
      /profile|details|account|user|name|email|wallet/i.test(pageText || "");
    expect(hasProfileContent).toBeTruthy();
  });

  test("no /api/auth/me 401 during navigation", async ({ authedPage }) => {
    const authResponses: number[] = [];
    authedPage.on("response", (res) => {
      if (res.url().includes("/api/auth/me")) {
        authResponses.push(res.status());
      }
    });

    await authedPage.goto("/investor/profile/details", { waitUntil: "domcontentloaded" });
    await authedPage.goto("/investor/profile/kyc", { waitUntil: "domcontentloaded" });

    const unauthorized = authResponses.filter((s) => s === 401);
    expect(unauthorized).toHaveLength(0);
  });
});
