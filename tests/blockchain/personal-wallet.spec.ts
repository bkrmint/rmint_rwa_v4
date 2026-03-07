import { expect } from "@playwright/test";
import { investorTest as test } from "../fixtures";
import { collectConsole, getCriticalErrors } from "../helpers/console-collector";

test.describe("Personal Wallet page", () => {
  test("/investor/wallet/personal loads without JS errors", async ({
    authedPage,
  }) => {
    const entries = collectConsole(authedPage);

    await authedPage.goto("/investor/wallet/personal", { waitUntil: "domcontentloaded" });

    await expect(authedPage).not.toHaveURL(/\/auth\/login/);

    const criticalErrors = getCriticalErrors(entries);
    expect(criticalErrors).toHaveLength(0);
  });

  test("page renders wallet UI elements", async ({ authedPage }) => {
    await authedPage.goto("/investor/wallet/personal", { waitUntil: "domcontentloaded" });

    const pageText = await authedPage.textContent("body");
    const hasWalletContent =
      /wallet|external|personal|link|connect|address/i.test(pageText || "");
    expect(hasWalletContent).toBeTruthy();
  });
});
