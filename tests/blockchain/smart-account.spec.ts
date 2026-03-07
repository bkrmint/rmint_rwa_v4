import { expect } from "@playwright/test";
import { investorTest as test } from "../fixtures";
import { collectConsole, getCriticalErrors } from "../helpers/console-collector";

test.describe("Smart Account page", () => {
  test("/investor/wallet/smart-account loads without JS errors", async ({
    authedPage,
  }) => {
    const entries = collectConsole(authedPage);

    await authedPage.goto("/investor/wallet/smart-account", { waitUntil: "domcontentloaded" });

    await expect(authedPage).not.toHaveURL(/\/auth\/login/);

    const criticalErrors = getCriticalErrors(entries);
    expect(criticalErrors).toHaveLength(0);
  });

  test("page contains wallet-related UI elements", async ({
    authedPage,
  }) => {
    await authedPage.goto("/investor/wallet/smart-account", { waitUntil: "domcontentloaded" });

    const pageText = await authedPage.textContent("body");
    const hasWalletContent =
      /wallet|account|address|0x|balance|connect/i.test(pageText || "");
    expect(hasWalletContent).toBeTruthy();
  });
});
