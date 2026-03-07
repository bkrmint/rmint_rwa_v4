import { test, expect } from "@playwright/test";
import { collectConsole, getCriticalErrors } from "../helpers/console-collector";

test.describe("Login page renders correctly", () => {
  test("/auth/login renders without JS errors", async ({ page }) => {
    const entries = collectConsole(page);

    await page.goto("/auth/login", { waitUntil: "domcontentloaded" });

    await expect(page.getByText("RMINT")).toBeVisible({ timeout: 30_000 });
    await expect(page.getByText("Welcome")).toBeVisible({ timeout: 30_000 });

    const criticalErrors = getCriticalErrors(entries);
    expect(criticalErrors).toHaveLength(0);
  });

  test("unauthenticated visit to /investor/profile/details redirects to login", async ({
    page,
  }) => {
    await page.goto("/investor/profile/details");
    await expect(page).toHaveURL(/\/auth\/login/);
  });
});
