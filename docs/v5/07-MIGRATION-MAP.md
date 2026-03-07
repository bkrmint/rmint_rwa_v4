# 07 -- Migration Map: V4 to V5

**Parent:** [00-OVERVIEW.md](./00-OVERVIEW.md)
**Depends On:** All previous docs

---

## Table of Contents

1. [Migration Strategy](#1-migration-strategy)
2. [Code That Migrates As-Is](#2-code-that-migrates-as-is)
3. [Code That Migrates With Changes](#3-code-that-migrates-with-changes)
4. [Code That Is Replaced](#4-code-that-is-replaced)
5. [New Code in V5](#5-new-code-in-v5)
6. [Database Schema Changes](#6-database-schema-changes)
7. [Dependency Changes](#7-dependency-changes)
8. [Environment Variables](#8-environment-variables)
9. [V5 Project Scaffold](#9-v5-project-scaffold)

---

## 1. Migration Strategy

V5 is a **new repository** (`rmint_rwa_v5`). Code is selectively copied from V4, not merged. This ensures a clean start with no dead code.

### Steps

1. Tag V4 as `v4-final`, push to remote
2. Create `rmint_rwa_v5` repo with fresh `bunx create-next-app` + shadcn/ui setup
3. Copy `contracts/` directory wholesale
4. Copy database schema and migration files
5. Copy server-side code (API routes, finance lib)
6. Copy shared UI primitives (shadcn components, typography)
7. Build new agentic canvas infrastructure
8. Build cards (reusing V4 component logic where applicable)
9. Build view templates
10. Wire agents and streaming

---

## 2. Code That Migrates As-Is

These files copy directly from V4 to V5 with no or trivial changes.

### Contracts (entire directory)

```
V4: contracts/                → V5: contracts/
```

The entire Foundry project copies unchanged: source contracts, tests, scripts, config.

### Database Schema

```
V4: src/db/schema.ts          → V5: src/db/schema.ts
V4: drizzle.config.ts         → V5: drizzle.config.ts
V4: drizzle/                   → V5: drizzle/
```

Plus the new lifecycle tables from `docs/LIFECYCLE_PLUGIN_ARCHITECTURE.md` (added in V5).

### Finance Library

```
V4: src/lib/finance/ledger.ts          → V5: src/lib/finance/ledger.ts
V4: src/lib/finance/pnl-engine.ts      → V5: src/lib/finance/pnl-engine.ts
V4: src/lib/finance/provision.ts        → V5: src/lib/finance/provision.ts
V4: src/lib/finance/chart-of-accounts.ts → V5: src/lib/finance/chart-of-accounts.ts
```

These are pure business logic with no UI coupling. Migrate as-is.

### Contract Client & ABIs

```
V4: src/lib/contracts/client.ts     → V5: src/lib/contracts/client.ts
V4: src/lib/contracts/addresses.ts  → V5: src/lib/contracts/addresses.ts
V4: src/lib/contracts/abis/*.json   → V5: src/lib/contracts/abis/*.json
```

Add missing ABIs (TokenSale, ChefVesting, RevenueDistributor) via `make abi`.

### Contract Hooks

```
V4: src/hooks/useRMOTToken.ts           → V5: src/hooks/useRMOTToken.ts
V4: src/hooks/useIdentityRegistry.ts    → V5: src/hooks/useIdentityRegistry.ts
V4: src/hooks/useTokenFactory.ts        → V5: src/hooks/useTokenFactory.ts
```

### Auth & Cookies

```
V4: src/lib/cookies.ts          → V5: src/lib/cookies.ts
V4: src/lib/auth.ts             → V5: src/lib/auth.ts
V4: src/lib/stripe.ts           → V5: src/lib/stripe.ts
V4: src/config.ts               → V5: src/config.ts
```

### shadcn/ui Components

```
V4: src/components/ui/*.tsx     → V5: src/components/ui/*.tsx
V4: components.json             → V5: components.json
```

Copy all shadcn primitives (button, card, dialog, form, input, label, select, table, tabs, etc.). These are the building blocks for cards.

### Hard Screen Pages

```
V4: src/app/auth/login/page.tsx        → V5: src/app/auth/login/page.tsx
V4: src/app/auth/logout/page.tsx       → V5: src/app/auth/logout/page.tsx
V4: src/app/onboarding/page.tsx        → V5: src/app/onboarding/page.tsx
V4: src/app/(features)/payment/        → V5: src/app/(features)/payment/
V4: src/app/dev/test-accounts/page.tsx → V5: src/app/dev/test-accounts/page.tsx
V4: src/app/auth/godmode/login/page.tsx → V5: src/app/auth/godmode/login/page.tsx
```

### Typography & Utils

```
V4: src/components/ui/typography.tsx    → V5: src/components/ui/typography.tsx
V4: src/lib/utils.ts                   → V5: src/lib/utils.ts
```

---

## 3. Code That Migrates With Changes

### Server Routes

V4 API routes migrate but with structural changes:

```
V4: src/server/index.ts                → V5: src/server/index.ts (add agent-stream routes)
V4: src/server/plugins/auth.routes.ts  → V5: src/server/plugins/auth.routes.ts
V4: src/server/plugins/finance.routes.ts → V5: src/server/plugins/finance.routes.ts
V4: src/server/plugins/restaurants.routes.ts → V5: src/server/plugins/restaurants.routes.ts
V4: src/server/plugins/dev.routes.ts   → V5: src/server/plugins/dev.routes.ts
```

New routes added:
```
NEW: src/server/plugins/agent-stream.routes.ts    (SSE for agent streaming)
NEW: src/server/plugins/lifecycle.routes.ts       (lifecycle FSM endpoints)
```

### Mastra Agents

V4 has a single unused agent. V5 expands to three role agents:

```
V4: src/lib/mastra/index.ts           → V5: src/lib/mastra/index.ts (expanded)
V4: src/lib/mastra/agents/portfolio.ts → V5: src/lib/mastra/agents/investor-agent.ts (evolved)
NEW: src/lib/mastra/agents/admin-agent.ts
NEW: src/lib/mastra/agents/chef-agent.ts
NEW: src/lib/mastra/tools/*.ts
```

### Sidebar

The sidebar component migrates but with updated routes:

```
V4: src/components/ui/sidebar/sidebar.tsx → V5: src/components/ui/sidebar/sidebar.tsx
```

Changes: All href values updated to canvas routes (`/admin/portfolio` instead of `/admin/restaurants/portfolio`). Remove links to deleted pages. Role-specific sidebars simplified.

### Root Layout

```
V4: src/app/layout.tsx → V5: src/app/layout.tsx
```

Changes: Remove CopilotKit provider. Add Mastra/AI providers if needed. Keep Jotai, React Query, theme providers.

### Jotai Atoms

```
V4: src/lib/jotai/atoms.ts → V5: src/lib/jotai/atoms.ts (replaced)
```

V4 atoms: `copilotSidebarOpenAtom`, `activeScreenAtom`, `screenContextAtom`
V5 atoms: `currentViewAtom`, `viewParamsAtom`, `viewHistoryAtom`, `agentStreamingAtom`, `viewCacheAtom`

### KYC Components (into form cards)

V4 KYC form logic migrates into the `investor.profile` and `chef.profile` view templates, potentially as a dedicated KYC card:

```
V4: src/features/kyc-management/KycForm.tsx → V5: Reference for form-kyc card (if needed)
V4: src/features/kyc-management/InvestorKycForm.tsx → Same
```

The actual KYC submission page remains a hard screen. The status display becomes part of the profile view template.

### Smart Account Components

V4 smart account components are complex and integrate deeply with Alchemy Account Kit. They migrate as wallet-related cards:

```
V4: src/features/smart-accounts/AlchemySmartAccount.tsx → V5: Wallet card (adapted)
V4: src/features/smart-accounts/SignerManagement.tsx → V5: Part of wallet card
V4: src/features/smart-accounts/LinkExternalWallet.tsx → V5: Part of wallet card
```

These may remain as traditional React components wrapped by a card, rather than being fully rewritten.

---

## 4. Code That Is Replaced

These V4 files are NOT migrated. Their functionality is replaced by the agentic canvas system.

### Page Files (~70 files)

All page.tsx files except the 5 hard screens are replaced by view templates + cards.

### CopilotKit Integration

```
REMOVED: src/components/chat/CopilotPanel.tsx
REMOVED: src/hooks/useScreenCopilot.ts
REMOVED: src/app/api/copilotkit/route.ts
REMOVED: CopilotKit provider in investor/layout.tsx
```

Replaced by: Mastra agents + Agent Bar + `useChat` from Vercel AI SDK.

### Feature Page Components

Components that were tightly coupled to specific page.tsx files are replaced by cards or view templates:

```
REPLACED: src/features/finance/components/AdminPortfolio.tsx → stats-grid + data-table cards in admin.portfolio template
REPLACED: src/features/finance/components/AdminBenchmarks.tsx → stats-grid + chart cards in admin.benchmarks template
REPLACED: src/features/finance/components/AdminDistributionQueue.tsx → data-table card in admin.distributions template
REPLACED: src/features/finance/components/AdminRmintRevenue.tsx → chart + stats-grid cards in admin.rmint-revenue template
REPLACED: src/features/finance/components/DailySummary.tsx → stats-grid card
REPLACED: src/features/finance/components/PnLView.tsx → pnl-table card
REPLACED: src/features/finance/components/SalesLog.tsx → data-table card
REPLACED: src/features/finance/components/ExpenseManager.tsx → data-table + form-expense cards
REPLACED: src/features/finance/components/RevenueChart.tsx → chart card
REPLACED: src/features/finance/components/WaterfallChart.tsx → chart card (waterfall type)
REPLACED: src/features/finance/components/InvestmentSummary.tsx → stats-grid card
```

### Restaurant Hub Components

```
REPLACED: src/features/admin/restaurants/rmot-lifecycle-card/ → lifecycle-strip card + restaurant.lifecycle template
REPLACED: src/features/admin/restaurants/listing/ → data-table card in admin.portfolio template
REPLACED: src/features/admin/restaurants/onboarding/ → Lifecycle plugin onboarding system
REPLACED: src/features/restaurant-hub/RMOTContract.tsx → token-overview card
REPLACED: src/features/restaurant-hub/SAFEContract.tsx → Lifecycle treasury plugin section
REPLACED: src/features/restaurant-hub/ChefVestingContract.tsx → vesting-schedule card
```

### Investor/Portfolio Display Components

```
REPLACED: src/features/investor-card/*.tsx → Simplified into investor.browse template + data-table card
REPLACED: src/features/portfolio-card/*.tsx → Simplified into investor.portfolio template + cards
```

### Layout Files

```
REPLACED: src/app/(dashboard)/admin/layout.tsx → (agentic)/layout.tsx
REPLACED: src/app/(dashboard)/admin/restaurants/[restaurantId]/layout.tsx → Canvas handles restaurant context
REPLACED: src/app/(dashboard)/investor/layout.tsx → (agentic)/layout.tsx (investor variant)
REPLACED: src/app/(dashboard)/chef/layout.tsx → (agentic)/layout.tsx (chef variant)
```

---

## 5. New Code in V5

### Agentic Canvas System

```
NEW: src/features/agentic-canvas/
  AgenticCanvas.tsx
  AgentBar.tsx
  ActionLinkHandler.tsx
  resolve-document.ts
  use-view-state.ts
  view-registry.ts
  card-registry.ts
  streamdown-config.ts
  streamdown-card-plugin.ts
```

### Card Components

```
NEW: src/features/agentic-cards/
  _registry.ts, base.ts
  StatsGrid.tsx, DataTable.tsx, PnlTable.tsx
  Chart.tsx
  FormSale.tsx, FormExpense.tsx, FormProfile.tsx
  ActionGroup.tsx, StatusBadge.tsx, LifecycleStrip.tsx
  TokenOverview.tsx, ComplianceStatus.tsx, VestingSchedule.tsx
  SaleProgress.tsx, RevenueClaim.tsx
  format.ts, endpoints.ts
```

### View Templates

```
NEW: src/lib/agentic/view-templates/
  _registry.ts
  admin-portfolio.ts, admin-benchmarks.ts, admin-distributions.ts, admin-rmint-revenue.ts
  restaurant-overview.ts, restaurant-financials.ts, restaurant-lifecycle.ts
  restaurant-investors.ts, restaurant-investor-detail.ts
  investor-browse.ts, investor-portfolio.ts, investor-profile.ts
  investor-banking.ts, investor-wallet.ts
  chef-dashboard.ts
```

### Agent Tools

```
NEW: src/lib/mastra/tools/
  types.ts, admin-tools.ts, investor-tools.ts, chef-tools.ts
  onchain-tools.ts, lifecycle-tools.ts
```

### Lifecycle System (from docs/LIFECYCLE_PLUGIN_ARCHITECTURE.md)

```
NEW: src/lib/lifecycle/
  types.ts, registry.ts, restaurant-machine.ts
  orchestrator.ts, document-composer.ts, hooks.ts

NEW: src/plugins/
  _registry.ts
  finance/, token/, compliance/, chef/, treasury/, pos/
```

### Canvas Pages

```
NEW: src/app/(agentic)/layout.tsx
NEW: src/app/(agentic)/admin/[[...view]]/page.tsx
NEW: src/app/(agentic)/investor/[[...view]]/page.tsx
NEW: src/app/(agentic)/chef/[[...view]]/page.tsx
```

---

## 6. Database Schema Changes

### Tables Unchanged

All existing V4 tables are unchanged:
- `users`, `kycSubmissions`, `kycDocuments`, `kycVerifications`, `linkedWallets`
- `bankAccounts`, `bankTransactions`, `stripeCustomers`, `stripePaymentMethods`, `stripePaymentIntents`
- `restaurants`, `restaurantAccounts`, `journalEntries`, `restaurantSales`, `restaurantExpenses`
- `payrollEntries`, `creatorRoyaltyEntries`, `investorRecords`, `distributions`, `budgetLines`

### New Columns on restaurants Table

```typescript
lifecyclePhase: varchar('lifecycle_phase', { length: 30 }).default('DRAFT'),
lifecycleState: jsonb('lifecycle_state').default({}),
```

### New Tables (from Lifecycle Plugin Architecture)

```typescript
restaurantPlugins    // (restaurant_id, plugin_id, status, config, provisioned_at, error)
lifecycleSnapshots   // (entity_type, entity_id, machine_state JSONB, version)
lifecycleEvents      // (entity_type, entity_id, event_type, event_data, from_phase, to_phase, plugin_id, triggered_by, user_id)
```

### Migration

Run new Drizzle migrations after copying schema to V5:
```bash
bunx drizzle-kit generate
bunx drizzle-kit push
```

---

## 7. Dependency Changes

### Keep from V4

| Package | Purpose |
|---------|---------|
| `next` (14.x) | Framework |
| `react`, `react-dom` | UI |
| `drizzle-orm`, `drizzle-kit`, `postgres` | Database |
| `elysia`, `@elysiajs/cors`, `@elysiajs/cookie` | API |
| `@tanstack/react-query` | Server state |
| `jotai` | Client state |
| `tailwindcss` (v4), `@tailwindcss/postcss` | Styling |
| `viem`, `wagmi`, `@wagmi/core` | Blockchain |
| `@alchemy/aa-alchemy`, `@alchemy/aa-core` | Smart accounts |
| `react-hook-form`, `@hookform/resolvers`, `zod` | Forms |
| `recharts` | Charts |
| `lucide-react` | Icons |
| `stripe`, `@stripe/stripe-js`, `@stripe/react-stripe-js` | Payments |
| `sonner` | Toasts |
| `@mastra/core` | Agent framework |
| `@ai-sdk/anthropic`, `ai` | LLM + streaming |
| `@radix-ui/*` | Primitives (via shadcn) |
| `class-variance-authority`, `clsx`, `tailwind-merge` | Styling utils |

### Add in V5

| Package | Purpose |
|---------|---------|
| `streamdown` | Streaming markdown renderer |
| `@streamdown/code` | Code block plugin |
| `@streamdown/mermaid` | Mermaid diagram plugin |
| `xstate` (v5) | Lifecycle state machine |

### Remove in V5

| Package | Reason |
|---------|--------|
| `@copilotkit/react-core` | Replaced by Mastra + Vercel AI SDK |
| `@copilotkit/react-ui` | Replaced by Agent Bar |
| `@copilotkit/runtime` | Replaced by agent-stream routes |
| `@anthropic-ai/sdk` | Use through `@ai-sdk/anthropic` instead |
| `@ag-ui/mastra` | CopilotKit adapter, no longer needed |

---

## 8. Environment Variables

### Kept from V4

```env
DATABASE_URL=
NEXT_PUBLIC_ALCHEMY_API_KEY=
NEXT_PUBLIC_ALCHEMY_GAS_POLICY_ID=
NEXT_PUBLIC_CHAIN_ENV=
ANTHROPIC_API_KEY=
STRIPE_SECRET_KEY=
STRIPE_WEBHOOK_SECRET=
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=
COOKIE_SECRET=
```

### New in V5

```env
# No new env vars needed -- Mastra uses ANTHROPIC_API_KEY via @ai-sdk/anthropic
```

### Removed in V5

```env
# COPILOTKIT_* -- no longer needed
```

---

## 9. V5 Project Scaffold

### Initial Setup Commands

```bash
# Create new repo
mkdir rmint_rwa_v5 && cd rmint_rwa_v5
git init

# Scaffold Next.js
bunx create-next-app@14 . --typescript --tailwind --eslint --app --src-dir --import-alias "@/*"

# Install shadcn/ui
bunx shadcn@latest init

# Copy contracts
cp -r ../rmint_rwa_v4/contracts ./contracts

# Copy docs
cp -r ../rmint_rwa_v4/docs ./docs

# Install core dependencies
bun add elysia @elysiajs/cors @elysiajs/cookie
bun add drizzle-orm postgres
bun add @tanstack/react-query jotai
bun add viem wagmi @wagmi/core
bun add @mastra/core @ai-sdk/anthropic ai
bun add streamdown @streamdown/code @streamdown/mermaid
bun add xstate
bun add react-hook-form @hookform/resolvers zod
bun add recharts
bun add stripe @stripe/stripe-js @stripe/react-stripe-js
bun add sonner lucide-react

bun add -d drizzle-kit @types/react @types/node typescript
```

### Initial File Copy Order

1. `contracts/` (wholesale)
2. `src/db/schema.ts` + `drizzle.config.ts` + `drizzle/`
3. `src/lib/finance/` (all files)
4. `src/lib/contracts/` (client, addresses, ABIs)
5. `src/lib/cookies.ts`, `src/lib/auth.ts`, `src/lib/stripe.ts`, `src/lib/utils.ts`
6. `src/config.ts`
7. `src/components/ui/` (all shadcn components)
8. `src/server/` (API routes)
9. `src/hooks/useRMOTToken.ts`, `useIdentityRegistry.ts`, `useTokenFactory.ts`, `useAuth.ts`
10. Hard screen pages (login, logout, onboarding, payment, dev)
11. Then build new V5 code on top

---

*Previous: [06-ONCHAIN-INTEGRATION.md](./06-ONCHAIN-INTEGRATION.md) | Next: [08-IMPLEMENTATION-PHASES.md](./08-IMPLEMENTATION-PHASES.md)*
