# RMINT Testing Architecture

## Purpose

Lightweight smoke test layer that catches regressions when AI tools (Cursor, Claude) modify application code. Run a 60-90 second sanity check after any change to verify nothing broke.

**Design principles:**
- **Zero source code modification** -- the test layer never touches `src/`. It is a fully independent horizontal layer.
- **No code mocking** -- tests hit the real running app. Only test data (cookies, DB seed records) is set up.
- **Black-box testing** -- tests interact with the app the same way a user does: via the browser and HTTP requests. No imports from application code.
- **Three independent tiers** -- Security, Web App, Blockchain. Each can run independently.

---

## Separation Architecture

### Why Full Separation?

| Concern | Approach |
|---|---|
| Test deps pollute app deps | Tests have their own `package.json` |
| Test config conflicts with app config | Tests have their own `tsconfig.json` |
| AI tools accidentally modify test code when editing app | Tests live in `tests/` not `src/` |
| Tests import internal modules and break on refactors | Tests never import from `src/` -- pure black-box |
| Test changes trigger app rebuilds | Separate dependency tree, no cross-references |

### Best Practice Research Summary

**Same repo, separate package** is the industry-recommended pattern (Playwright docs, Turborepo guides, community consensus on ray.run and Stack Overflow). Benefits:

1. **CI/CD simplicity** -- tests run on every PR without cross-repo workflow dispatch
2. **Version sync** -- tests always match the app version (no drift between repos)
3. **Developer experience** -- one `git clone`, one workspace
4. **Clean boundary** -- own `package.json` + `tsconfig.json` = no dependency bleeding

**Separate repo** is only justified for strict compliance requirements (PCI, SOX) or dedicated QA teams with different release cadences. Not needed here.

---

## Directory Structure

```
rmint_rwa_v4/
  src/                          # Application source (NEVER modified by tests)
  docs/
    TESTING_ARCHITECTURE.md     # This file
  tests/                        # Independent test layer
    package.json                # Test-only dependencies (@playwright/test, etc.)
    tsconfig.json               # Test-only TypeScript config
    playwright.config.ts        # Playwright configuration
    helpers/
      auth-cookies.ts           # HMAC cookie signing (standalone, no src/ imports)
      console-collector.ts      # Captures console.error/console.warn during tests
      test-data.ts              # Test wallet addresses, expected routes, etc.
    fixtures.ts                 # Authenticated page fixtures for each role
    security/
      middleware-redirects.spec.ts
      role-enforcement.spec.ts
      auth-api-codes.spec.ts
      logout-cleanup.spec.ts
    webapp/
      login-page.spec.ts
      investor-navigation.spec.ts
      admin-navigation.spec.ts
      chef-navigation.spec.ts
      copilot-panel.spec.ts
    blockchain/
      smart-account.spec.ts
      signing-device.spec.ts
      personal-wallet.spec.ts
```

### Key: No Cross-References

```
tests/helpers/auth-cookies.ts
  - Replicates HMAC-SHA256 signing using Node.js crypto
  - Uses the same COOKIE_SECRET default as the app (public dev value)
  - Does NOT import from src/lib/cookies.ts
  - This is data setup, not code mocking

tests/fixtures.ts
  - Uses Playwright's context.addCookies() to inject auth state
  - Does NOT import from src/providers/AuthProvider.tsx
  - Treats the app as a black box
```

---

## Tier 1: Security Infrastructure (`bun test:security`)

Verifies auth, middleware, and role enforcement work correctly.

### middleware-redirects.spec.ts
- Visit `/investor/profile/details` without cookies --> redirected to `/auth/login`
- Visit `/admin` without cookies --> redirected to `/auth/login`
- Visit `/chef` without cookies --> redirected to `/auth/login`
- Visit `/auth/login` without cookies --> page loads normally (public path)

### role-enforcement.spec.ts
- Inject `investor` cookies, visit `/admin` --> redirected to `/auth/login`
- Inject `chef` cookies, visit `/investor` --> redirected to `/auth/login`
- Inject `admin` cookies, visit `/chef` --> redirected to `/auth/login`
- Inject `investor` cookies, visit `/investor/profile/details` --> page loads (allowed)

### auth-api-codes.spec.ts
- With valid auth cookies + real user: `GET /api/auth/me` returns 200
- Without cookies: `GET /api/auth/me` returns 401
- Navigate between investor pages: all `/api/auth/me` calls return 200 (no race conditions)
- Clear cookies, refresh protected page --> redirect to `/auth/login`

### logout-cleanup.spec.ts
- `POST /api/auth/logout` clears `rmint-platform-role` cookie
- After logout, visit `/investor/profile/details` --> redirect to `/auth/login`
- After logout, visit `/auth/login` --> page loads without redirect loop
- No stale role cookie causes infinite redirects

---

## Tier 2: Web App Smoke Tests (`bun test:webapp`)

Verifies pages render, navigation works, and UI components are present.

### login-page.spec.ts
- `/auth/login` renders without JavaScript errors
- Page contains "RMINT" heading text
- AuthCard component is present in DOM
- No `console.error` output during page load

### investor-navigation.spec.ts (with investor auth)
- Navigate to `/investor/bank-transfer` --> page loads, no redirect to login
- Navigate to `/investor/profile/kyc` --> page loads, no 401 in network
- Navigate to `/investor/wallet/smart-account` --> page loads
- Navigate to `/investor/wallet/signers` --> page loads without errors
- Navigate to `/investor/wallet/personal` --> page loads without errors
- Navigate to `/investor/profile/details` --> page loads, contains a form element
- Sidebar is visible and contains investor navigation items
- Brief spinner/loading state appears before content (the isReady gate)
- No `console.log` spam for "LayoutClient" or "Rendering expanded sidebar"

### admin-navigation.spec.ts (with admin auth)
- Navigate to `/admin` --> page loads
- Sidebar contains admin-specific items (not investor items)
- Navigate to 2-3 admin subpages --> each loads without auth errors
- No `GET /api/auth/me` 400 errors in terminal

### chef-navigation.spec.ts (with chef auth)
- Navigate to `/chef` --> page loads
- Sidebar contains chef-specific items
- Navigate to 2-3 chef subpages --> each loads without auth errors

### copilot-panel.spec.ts (with investor auth)
- On `/investor/profile/details`, CopilotKit panel container exists in DOM
- Copilot input field is visible and can receive text input
- Panel is present on other investor pages too (spot check 1-2 pages)

---

## Tier 3: Blockchain Smoke Tests (`bun test:blockchain`)

Verifies wallet/blockchain-related pages render correctly.

### smart-account.spec.ts (with investor auth)
- `/investor/wallet/smart-account` loads without JS errors
- Page contains wallet-related UI elements (address display or connect prompt)
- No unhandled promise rejections in console

### signing-device.spec.ts (with investor auth)
- `/investor/wallet/signers` loads without JS errors
- Page renders signer management UI elements
- No unhandled promise rejections in console

### personal-wallet.spec.ts (with investor auth)
- `/investor/wallet/personal` loads without JS errors
- Page renders wallet UI elements
- No unhandled promise rejections in console

**Future expansion**: When deeper blockchain testing is needed (actual wallet signing, transaction flows), [Synpress](https://synpress.io/) extends Playwright with MetaMask/wallet automation. The directory structure accommodates this.

---

## Auth Cookie Strategy (No Code Mocking)

The app's middleware (`src/middleware.ts`) checks two cookies:

1. **`alchemy-account-state`** -- any truthy JSON value means "wallet is connected"
2. **`rmint-platform-role`** -- HMAC-SHA256 signed role string

### How the Real App Signs Cookies

```
signValue("investor")
  --> HMAC-SHA256("investor", "rmint-dev-secret-change-in-production-abc123")
  --> base64url encode
  --> "investor.{signature}"
```

### How Tests Replicate This (Standalone)

`tests/helpers/auth-cookies.ts` contains a standalone implementation:

```typescript
import { createHmac } from "node:crypto";

const DEV_COOKIE_SECRET = "rmint-dev-secret-change-in-production-abc123";

function signRole(role: string): string {
  const signature = createHmac("sha256", DEV_COOKIE_SECRET)
    .update(role)
    .digest("base64url");
  return `${role}.${signature}`;
}

function buildAlchemyState(walletAddress: string): string {
  return encodeURIComponent(JSON.stringify({ accountAddress: walletAddress }));
}
```

This is **data setup** -- creating the same cookies the real app creates. The middleware sees valid cookies and lets the request through. No application code is modified or mocked.

### For `/api/auth/me` to Return 200

The API endpoint also looks up the wallet address in the database. Tests use one of:
- **Existing seed data** -- the `bun db:seed` script creates test users
- **API registration** -- `POST /api/auth/register` with a test wallet address before running tests

---

## Configuration

### tests/package.json

```json
{
  "name": "rmint-e2e-tests",
  "private": true,
  "scripts": {
    "test": "playwright test",
    "test:security": "playwright test --project=security",
    "test:webapp": "playwright test --project=webapp",
    "test:blockchain": "playwright test --project=blockchain",
    "test:headed": "playwright test --headed",
    "test:report": "playwright show-report"
  },
  "devDependencies": {
    "@playwright/test": "latest"
  }
}
```

### tests/tsconfig.json

```json
{
  "compilerOptions": {
    "target": "ESNext",
    "module": "ESNext",
    "moduleResolution": "bundler",
    "strict": true,
    "esModuleInterop": true,
    "skipLibCheck": true,
    "outDir": "dist",
    "rootDir": ".",
    "baseUrl": ".",
    "paths": {
      "@helpers/*": ["./helpers/*"]
    }
  },
  "include": ["**/*.ts"],
  "exclude": ["node_modules", "dist"]
}
```

### tests/playwright.config.ts

```typescript
import { defineConfig } from "@playwright/test";

export default defineConfig({
  testDir: ".",
  timeout: 15_000,
  retries: 1,
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  reporter: [
    ["html", { open: "never" }],
    ["list"],
  ],
  use: {
    baseURL: "http://localhost:3000",
    trace: "on-first-retry",
    screenshot: "only-on-failure",
  },
  webServer: {
    command: "cd .. && bun dev",
    port: 3000,
    reuseExistingServer: true,
    timeout: 30_000,
  },
  projects: [
    {
      name: "security",
      testDir: "./security",
    },
    {
      name: "webapp",
      testDir: "./webapp",
    },
    {
      name: "blockchain",
      testDir: "./blockchain",
    },
  ],
});
```

---

## Root package.json Convenience Scripts

Add to the root `package.json` (these just delegate to the test layer):

```json
{
  "test:smoke": "cd tests && bunx playwright test",
  "test:security": "cd tests && bunx playwright test --project=security",
  "test:webapp": "cd tests && bunx playwright test --project=webapp",
  "test:blockchain": "cd tests && bunx playwright test --project=blockchain"
}
```

---

## Workflow

### After Any Code Change
```bash
bun test:smoke          # Runs all 3 tiers (~60-90s)
```

### After Auth/Middleware Changes
```bash
bun test:security       # Just security tier (~15s)
```

### After UI/Page Changes
```bash
bun test:webapp         # Just webapp tier (~30s)
```

### After Blockchain/Wallet Changes
```bash
bun test:blockchain     # Just blockchain tier (~15s)
```

### Debug a Failure
```bash
bun test:smoke --headed          # Watch the browser
cd tests && bunx playwright show-report  # HTML report with screenshots
```

---

## Keeping Tests in Sync

Tests are intentionally **thin** -- they check observable behaviors, not implementation details:

| When you... | Update this test... |
|---|---|
| Add a new investor page | Add one route check to `investor-navigation.spec.ts` |
| Add a new admin page | Add one route check to `admin-navigation.spec.ts` |
| Change a redirect target | Update the expected URL in the relevant security spec |
| Remove a sidebar item | Update the sidebar assertion in the navigation spec |
| Add a new role | Add a new fixture in `fixtures.ts` + role enforcement test |
| Change auth cookie name | Update `auth-cookies.ts` helper |

Each test maps 1:1 to a user-visible behavior. When AI modifies code, you immediately see which behavior broke.

---

## Future Expansion

### Synpress for Deep Blockchain Testing
When you need to test actual wallet signing and transaction flows, [Synpress](https://synpress.io/) extends Playwright with wallet automation (MetaMask, etc.). Add it to `tests/package.json` and create deeper specs in `tests/blockchain/`.

### Playwright MCP for AI-Assisted Test Writing
Add the official Playwright MCP server to Cursor (Settings > Tools & MCP):
- Name: `playwright`
- Command: `npx`
- Args: `-y @playwright/mcp@latest`

This lets Cursor generate and debug tests using natural language.

### CI/CD Integration
Add a GitHub Actions workflow that:
1. Installs test dependencies (`cd tests && bun install`)
2. Installs Playwright browsers (`cd tests && bunx playwright install chromium`)
3. Starts the app (`bun dev &`)
4. Runs smoke tests (`cd tests && bunx playwright test`)
5. Uploads HTML report + failure screenshots as artifacts
