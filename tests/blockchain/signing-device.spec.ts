import { expect } from "@playwright/test";
import { investorTest as test } from "../fixtures";
import { collectConsole, getCriticalErrors } from "../helpers/console-collector";

test.describe("Signing Device page", () => {
  test("/investor/wallet/signers loads without JS errors", async ({
    authedPage,
  }) => {
    const entries = collectConsole(authedPage);

    await authedPage.goto("/investor/wallet/signers", { waitUntil: "domcontentloaded" });

    await expect(authedPage).not.toHaveURL(/\/auth\/login/);

    const criticalErrors = getCriticalErrors(entries);
    expect(criticalErrors).toHaveLength(0);
  });

  test("page renders signer-related UI elements", async ({
    authedPage,
  }) => {
    await authedPage.goto("/investor/wallet/signers", { waitUntil: "domcontentloaded" });

    const pageText = await authedPage.textContent("body");
    const hasSignerContent =
      /signer|signing|device|passkey|key|manage/i.test(pageText || "");
    expect(hasSignerContent).toBeTruthy();
  });
});
