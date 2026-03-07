import { test as base, type Page } from "@playwright/test";
import type { InvestorPersona } from "./data/investor-personas";
import { injectAuth, type TestRole } from "./helpers/auth-cookies";
import { type ConsoleEntry, collectConsole } from "./helpers/console-collector";
import { TEST_WALLET } from "./helpers/test-data";

type AuthFixtures = {
  authedPage: Page;
  consoleEntries: ConsoleEntry[];
};

type PersonaFixtures = AuthFixtures & {
  persona: InvestorPersona;
};

function createAuthTest(role: TestRole) {
  return base.extend<AuthFixtures>({
    authedPage: async ({ page, context }, use) => {
      await injectAuth(context, { role, walletAddress: TEST_WALLET });
      await use(page);
    },
    consoleEntries: async ({ page }, use) => {
      const entries = collectConsole(page);
      await use(entries);
    },
  });
}

export function createInvestorTest(persona: InvestorPersona) {
  return base.extend<PersonaFixtures>({
    persona: async (_opts, use) => {
      await use(persona);
    },
    authedPage: async ({ page, context }, use) => {
      await injectAuth(context, {
        role: "investor",
        walletAddress: persona.walletAddress,
      });
      await use(page);
    },
    consoleEntries: async ({ page }, use) => {
      const entries = collectConsole(page);
      await use(entries);
    },
  });
}

export const investorTest = createAuthTest("investor");
export const adminTest = createAuthTest("admin");
export const chefTest = createAuthTest("chef");

export const unauthTest = base.extend<{
  consoleEntries: ConsoleEntry[];
}>({
  consoleEntries: async ({ page }, use) => {
    const entries = collectConsole(page);
    await use(entries);
  },
});
