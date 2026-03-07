import { test, expect } from "@playwright/test";
import { PROTECTED_PATHS, PUBLIC_PATHS } from "../helpers/test-data";

test.describe("Middleware redirects unauthenticated users", () => {
  for (const path of PROTECTED_PATHS) {
    test(`${path} redirects to /auth/login`, async ({ page }) => {
      await page.goto(path, { waitUntil: "domcontentloaded" });
      await expect(page).toHaveURL(/\/auth\/login/);
    });
  }

  for (const path of PUBLIC_PATHS) {
    test(`${path} loads without redirect`, async ({ page }) => {
      const response = await page.goto(path, { waitUntil: "domcontentloaded" });
      expect(response?.status()).toBeLessThan(400);
      await expect(page).toHaveURL(new RegExp(path.replace("/", "\\/")));
    });
  }
});
