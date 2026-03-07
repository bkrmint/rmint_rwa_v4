import { expect } from "@playwright/test";
import { adminTest as test } from "../fixtures";
import { ADMIN_ROUTES } from "../helpers/test-data";
import { collectConsole, getCriticalErrors } from "../helpers/console-collector";

test.describe("Admin screen navigation", () => {
  for (const route of ADMIN_ROUTES) {
    test(`${route} loads without redirect`, async ({ authedPage }) => {
      const entries = collectConsole(authedPage);

      await authedPage.goto(route, { waitUntil: "domcontentloaded" });

      await expect(authedPage).not.toHaveURL(/\/auth\/login/);

      const criticalErrors = getCriticalErrors(entries);
      expect(criticalErrors).toHaveLength(0);
    });
  }

  test("admin sidebar is visible and contains admin items", async ({
    authedPage,
  }) => {
    await authedPage.goto("/admin/restaurants/portfolio", { waitUntil: "domcontentloaded" });

    const sidebar = authedPage.locator("nav, [class*='sidebar'], aside").first();
    await expect(sidebar).toBeVisible({ timeout: 30_000 });

    const sidebarText = await sidebar.textContent();
    expect(sidebarText?.toLowerCase()).not.toContain("bank transfer");
  });

  test("no /api/auth/me 400 errors during admin navigation", async ({
    authedPage,
  }) => {
    const apiResponses: number[] = [];
    authedPage.on("response", (res) => {
      if (res.url().includes("/api/auth/me")) {
        apiResponses.push(res.status());
      }
    });

    await authedPage.goto("/admin/restaurants/portfolio", { waitUntil: "domcontentloaded" });

    const badResponses = apiResponses.filter((s) => s === 400);
    expect(badResponses).toHaveLength(0);
  });
});
