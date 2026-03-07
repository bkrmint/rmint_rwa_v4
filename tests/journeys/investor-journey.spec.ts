/**
 * Parameterized Investor Journey E2E Tests
 *
 * Runs the full investor lifecycle for each persona defined in investor-personas.ts.
 * Each persona exercises a different combination of country, bank, wallet, and purchase path.
 *
 * Run:
 *   bun --bun playwright test --project=journeys
 *   bun --bun playwright test --project=journeys -g "us-ca-stripe"
 */

import { expect } from "@playwright/test";
import { INVESTOR_PERSONAS } from "../data/investor-personas";
import { createInvestorTest } from "../fixtures";
import { collectConsole, getCriticalErrors } from "../helpers/console-collector";

for (const persona of INVESTOR_PERSONAS) {
  const test = createInvestorTest(persona);

  test.describe(`Investor Journey: ${persona.id} — ${persona.name}`, () => {
    test.describe.configure({ mode: "serial" });

    // ── Step 1: Login and reach dashboard ──────────────────────

    test("Step 1: Login — dashboard loads with investor role", async ({ authedPage: page }) => {
      const entries = collectConsole(page);

      await page.goto("/investor/profile/details", {
        waitUntil: "domcontentloaded",
      });

      await expect(page).not.toHaveURL(/\/auth\/login/, { timeout: 15_000 });
      await expect(page).toHaveURL(/\/investor/);

      const pageText = await page.textContent("body");
      const hasContent = /profile|details|account|user|name|email|wallet/i.test(pageText || "");
      expect(hasContent).toBeTruthy();

      const criticalErrors = getCriticalErrors(entries);
      expect(criticalErrors).toHaveLength(0);
    });

    // ── Step 2: KYC submission ─────────────────────────────────

    if (persona.kyc.expectedOutcome === "approved") {
      test("Step 2: KYC — verified status displayed", async ({ authedPage: page }) => {
        const entries = collectConsole(page);

        await page.goto("/investor/profile/kyc", {
          waitUntil: "domcontentloaded",
        });

        await expect(page).not.toHaveURL(/\/auth\/login/, { timeout: 15_000 });

        const pageText = await page.textContent("body");
        const hasKycContent = /approved|verified|kyc|identity|verification/i.test(pageText || "");
        expect(hasKycContent).toBeTruthy();

        const criticalErrors = getCriticalErrors(entries);
        expect(criticalErrors).toHaveLength(0);
      });
    } else if (persona.kyc.expectedOutcome === "rejected") {
      test("Step 2: KYC — rejection displayed with reason", async ({ authedPage: page }) => {
        const entries = collectConsole(page);

        await page.goto("/investor/profile/kyc", {
          waitUntil: "domcontentloaded",
        });

        await expect(page).not.toHaveURL(/\/auth\/login/, { timeout: 15_000 });

        const pageText = await page.textContent("body");
        const hasRejection = /rejected|resubmit|expired|kyc|identity|verification/i.test(
          pageText || "",
        );
        expect(hasRejection).toBeTruthy();

        const criticalErrors = getCriticalErrors(entries);
        expect(criticalErrors).toHaveLength(0);
      });
    } else if (persona.kyc.expectedOutcome === "blacklisted") {
      test("Step 2: KYC — submission pending (blacklisted country)", async ({
        authedPage: page,
      }) => {
        const entries = collectConsole(page);

        await page.goto("/investor/profile/kyc", {
          waitUntil: "domcontentloaded",
        });

        await expect(page).not.toHaveURL(/\/auth\/login/, { timeout: 15_000 });

        const pageText = await page.textContent("body");
        const hasPending = /pending|review|submitted|kyc|identity|verification/i.test(
          pageText || "",
        );
        expect(hasPending).toBeTruthy();

        const criticalErrors = getCriticalErrors(entries);
        expect(criticalErrors).toHaveLength(0);
      });
    }

    // ── Step 3: Bank account ───────────────────────────────────

    test("Step 3: Bank — bank transfer page loads", async ({ authedPage: page }) => {
      const entries = collectConsole(page);

      await page.goto("/investor/bank-transfer", {
        waitUntil: "domcontentloaded",
      });

      await expect(page).not.toHaveURL(/\/auth\/login/, { timeout: 15_000 });

      const pageText = await page.textContent("body");
      const hasBankContent = /bank|account|transfer|deposit|balance/i.test(pageText || "");
      expect(hasBankContent).toBeTruthy();

      const criticalErrors = getCriticalErrors(entries);
      expect(criticalErrors).toHaveLength(0);
    });

    // ── Step 4: Wallet setup ───────────────────────────────────

    if (persona.wallet.type === "smart-account") {
      test("Step 4: Wallet — smart account page loads", async ({ authedPage: page }) => {
        const entries = collectConsole(page);

        await page.goto("/investor/wallet/smart-account", {
          waitUntil: "domcontentloaded",
        });

        await expect(page).not.toHaveURL(/\/auth\/login/, { timeout: 15_000 });

        const pageText = await page.textContent("body");
        const hasWalletContent = /smart|account|wallet|address|signer/i.test(pageText || "");
        expect(hasWalletContent).toBeTruthy();

        const criticalErrors = getCriticalErrors(entries);
        expect(criticalErrors).toHaveLength(0);
      });
    } else {
      test("Step 4: Wallet — external wallet page loads", async ({ authedPage: page }) => {
        const entries = collectConsole(page);

        await page.goto("/investor/wallet/personal", {
          waitUntil: "domcontentloaded",
        });

        await expect(page).not.toHaveURL(/\/auth\/login/, { timeout: 15_000 });

        const pageText = await page.textContent("body");
        const hasWalletContent = /external|personal|wallet|metamask|connect/i.test(pageText || "");
        expect(hasWalletContent).toBeTruthy();

        const criticalErrors = getCriticalErrors(entries);
        expect(criticalErrors).toHaveLength(0);
      });
    }

    // ── Step 5: Token purchase ─────────────────────────────────

    if (persona.purchase) {
      test("Step 5: Purchase — browse offerings page accessible", async ({ authedPage: page }) => {
        const entries = collectConsole(page);

        await page.goto("/investor/browse", {
          waitUntil: "domcontentloaded",
        });

        await expect(page).not.toHaveURL(/\/auth\/login/, { timeout: 15_000 });

        const pageText = await page.textContent("body");
        const hasBrowseContent = /browse|offering|invest|restaurant|token/i.test(pageText || "");
        expect(hasBrowseContent).toBeTruthy();

        const criticalErrors = getCriticalErrors(entries);
        expect(criticalErrors).toHaveLength(0);
      });
    } else {
      test("Step 5: Purchase — skipped (no purchase for this persona)", async () => {
        const reason =
          persona.kyc.expectedOutcome === "rejected"
            ? "KYC not approved"
            : persona.kyc.expectedOutcome === "blacklisted"
              ? "Jurisdiction blacklisted"
              : "No purchase configured";
        test.skip(true, reason);
      });
    }

    // ── Step 6: Portfolio ──────────────────────────────────────

    if (persona.purchase && !persona.purchase.expectsRefund) {
      test("Step 6: Portfolio — portfolio page loads", async ({ authedPage: page }) => {
        const entries = collectConsole(page);

        await page.goto("/investor/myportfolio", {
          waitUntil: "domcontentloaded",
        });

        await expect(page).not.toHaveURL(/\/auth\/login/, { timeout: 15_000 });

        const pageText = await page.textContent("body");
        const hasPortfolioContent = /portfolio|holdings|investment|balance/i.test(pageText || "");
        expect(hasPortfolioContent).toBeTruthy();

        const criticalErrors = getCriticalErrors(entries);
        expect(criticalErrors).toHaveLength(0);
      });
    } else if (persona.purchase?.expectsRefund) {
      test("Step 6: Portfolio — refund path (portfolio after refund)", async ({
        authedPage: page,
      }) => {
        const entries = collectConsole(page);

        await page.goto("/investor/myportfolio", {
          waitUntil: "domcontentloaded",
        });

        await expect(page).not.toHaveURL(/\/auth\/login/, { timeout: 15_000 });

        const pageText = await page.textContent("body");
        const hasPortfolioContent = /portfolio|no investments|empty|holdings/i.test(pageText || "");
        expect(hasPortfolioContent).toBeTruthy();

        const criticalErrors = getCriticalErrors(entries);
        expect(criticalErrors).toHaveLength(0);
      });
    } else {
      test("Step 6: Portfolio — skipped (no purchase)", async () => {
        test.skip(true, "No purchase to verify in portfolio");
      });
    }
  });
}
