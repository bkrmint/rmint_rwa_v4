# 08 -- Implementation Phases: Sprint-by-Sprint Build Plan

**Parent:** [00-OVERVIEW.md](./00-OVERVIEW.md)
**Depends On:** All previous docs

---

## Table of Contents

1. [Phase Overview](#1-phase-overview)
2. [Phase 0: V4 Finalization & V5 Scaffold](#2-phase-0-v4-finalization--v5-scaffold)
3. [Phase 1: Agentic Canvas Foundation](#3-phase-1-agentic-canvas-foundation)
4. [Phase 2: Cards & Admin Views](#4-phase-2-cards--admin-views)
5. [Phase 3: Agent Intelligence & Streaming](#5-phase-3-agent-intelligence--streaming)
6. [Phase 4: Investor & Chef Canvas](#6-phase-4-investor--chef-canvas)
7. [Phase 5: Lifecycle Plugin System](#7-phase-5-lifecycle-plugin-system)
8. [Phase 6: On-Chain Integration](#8-phase-6-on-chain-integration)
9. [Phase 7: Polish & Production](#9-phase-7-polish--production)
10. [Risk Register](#10-risk-register)

---

## 1. Phase Overview


| Phase | Duration  | Focus                                 | Deliverable                                     |
| ----- | --------- | ------------------------------------- | ----------------------------------------------- |
| **0** | 1 sprint  | V4 finalization, V5 repo scaffold     | Tagged V4, empty V5 with deps                   |
| **1** | 2 sprints | Canvas + Streamdown + Card system     | Admin canvas renders 1 view template            |
| **2** | 2 sprints | All cards + all admin view templates  | Full admin experience                           |
| **3** | 2 sprints | Mastra agents + streaming + Agent Bar | Agent enhancement + freeform queries            |
| **4** | 2 sprints | Investor & chef canvas + templates    | All three role canvases working                 |
| **5** | 2 sprints | Lifecycle plugin system + XState FSM  | restaurant.lifecycle view fully functional      |
| **6** | 1 sprint  | On-chain cards + agent tools          | Token, compliance, vesting, sale, revenue cards |
| **7** | 2 sprints | Production readiness                  | Auth, testing, performance, deployment          |


**Total: ~~14 sprints (~~7 months at 2-week sprints)**

---

## 2. Phase 0: V4 Finalization & V5 Scaffold

**Goal:** Preserve V4 completely, set up V5 repository with all dependencies.

### Tasks


| #    | Task                                                                          | Files                                               |
| ---- | ----------------------------------------------------------------------------- | --------------------------------------------------- |
| 0.1  | Commit all V4 work (unstaged changes)                                         | `git add . && git commit`                           |
| 0.2  | Tag V4 as `v4-final`                                                          | `git tag v4-final`                                  |
| 0.3  | Push V4 to remote                                                             | `git push origin main --tags`                       |
| 0.4  | Create `rmint_rwa_v5` repo                                                    | `mkdir rmint_rwa_v5 && cd rmint_rwa_v5 && git init` |
| 0.5  | Scaffold Next.js 14 + Tailwind v4                                             | `bunx create-next-app@14`                           |
| 0.6  | Install all dependencies (see `07-MIGRATION-MAP.md` section 9)                | `bun add ...`                                       |
| 0.7  | Initialize shadcn/ui                                                          | `bunx shadcn@latest init`                           |
| 0.8  | Copy contracts directory                                                      | `cp -r ../rmint_rwa_v4/contracts .`                 |
| 0.9  | Copy database schema + Drizzle config                                         | Schema, drizzle.config.ts                           |
| 0.10 | Copy lib/finance, lib/contracts, lib/cookies, lib/auth, lib/stripe, lib/utils | Core libraries                                      |
| 0.11 | Copy shadcn/ui components                                                     | `src/components/ui/`                                |
| 0.12 | Copy hard screen pages (login, logout, onboarding, payment, dev)              | 5 page files                                        |
| 0.13 | Copy server routes (auth, finance, restaurants, dev)                          | `src/server/`                                       |
| 0.14 | Copy contract hooks                                                           | `src/hooks/useRMOTToken.ts`, etc.                   |
| 0.15 | Copy V5 architecture docs                                                     | `docs/v5/`                                          |
| 0.16 | Verify `bun dev` starts without errors                                        | --                                                  |
| 0.17 | Verify API endpoints respond                                                  | `curl /api/health`                                  |


**Deliverable:** V5 repo boots, API works, hard screens render, no agentic features yet.

---

## 3. Phase 1: Agentic Canvas Foundation

**Goal:** Build the core canvas infrastructure so one view template renders with cards.

### Sprint 1.1: Canvas + Streamdown


| #    | Task                                                   | Output File                                             |
| ---- | ------------------------------------------------------ | ------------------------------------------------------- |
| 1.1  | Install Streamdown + plugins                           | `package.json`                                          |
| 1.2  | Create `streamdown-config.ts`                          | `src/features/agentic-canvas/streamdown-config.ts`      |
| 1.3  | Create `streamdown-card-plugin.ts` (:::card directive) | `src/features/agentic-canvas/streamdown-card-plugin.ts` |
| 1.4  | Create `CardRegistry` class                            | `src/features/agentic-canvas/card-registry.ts`          |
| 1.5  | Create `ViewRegistry` class                            | `src/features/agentic-canvas/view-registry.ts`          |
| 1.6  | Create `AgenticCanvas` component                       | `src/features/agentic-canvas/AgenticCanvas.tsx`         |
| 1.7  | Create `resolve-document.ts` (template interpolation)  | `src/features/agentic-canvas/resolve-document.ts`       |
| 1.8  | Create `use-view-state.ts` (URL → view ID)             | `src/features/agentic-canvas/use-view-state.ts`         |
| 1.9  | Create `ActionLinkHandler` (agent:// links)            | `src/features/agentic-canvas/ActionLinkHandler.tsx`     |
| 1.10 | Create Jotai atoms for canvas state                    | `src/lib/agentic/atoms.ts`                              |
| 1.11 | Create types                                           | `src/lib/agentic/types.ts`                              |


### Sprint 1.2: First View Template + First Card


| #    | Task                                                            | Output File                                         |
| ---- | --------------------------------------------------------------- | --------------------------------------------------- |
| 1.12 | Create `(agentic)/layout.tsx` with sidebar                      | `src/app/(agentic)/layout.tsx`                      |
| 1.13 | Create admin canvas page                                        | `src/app/(agentic)/admin/[[...view]]/page.tsx`      |
| 1.14 | Build `StatsGrid` card (first card)                             | `src/features/agentic-cards/StatsGrid.tsx`          |
| 1.15 | Build `DataTable` card                                          | `src/features/agentic-cards/DataTable.tsx`          |
| 1.16 | Build `CardWrapper` base                                        | `src/features/agentic-cards/base.ts`                |
| 1.17 | Create card registry file                                       | `src/features/agentic-cards/_registry.ts`           |
| 1.18 | Create `admin.portfolio` view template                          | `src/lib/agentic/view-templates/admin-portfolio.ts` |
| 1.19 | Create template registry                                        | `src/lib/agentic/view-templates/_registry.ts`       |
| 1.20 | Update sidebar links to canvas routes                           | `src/components/ui/sidebar/sidebar.tsx`             |
| 1.21 | Verify: `/admin/portfolio` renders portfolio with stats + table | Manual test                                         |


**Deliverable:** Admin canvas at `/admin/portfolio` shows stats-grid and data-table cards from a view template. Streamdown renders markdown + cards. No agent yet.

---

## 4. Phase 2: Cards & Admin Views

**Goal:** Build all remaining cards and all admin view templates.

### Sprint 2.1: Remaining Cards


| #   | Task                                     | Output File                 |
| --- | ---------------------------------------- | --------------------------- |
| 2.1 | Build `PnlTable` card                    | `PnlTable.tsx`              |
| 2.2 | Build `Chart` card (line, bar, composed) | `Chart.tsx`                 |
| 2.3 | Build `FormSale` card                    | `FormSale.tsx`              |
| 2.4 | Build `FormExpense` card                 | `FormExpense.tsx`           |
| 2.5 | Build `ActionGroup` card                 | `ActionGroup.tsx`           |
| 2.6 | Build `StatusBadge` card                 | `StatusBadge.tsx`           |
| 2.7 | Build `LifecycleStrip` card              | `LifecycleStrip.tsx`        |
| 2.8 | Build format utilities                   | `format.ts`, `endpoints.ts` |


### Sprint 2.2: Admin View Templates


| #    | Task                                           | Output File                     |
| ---- | ---------------------------------------------- | ------------------------------- |
| 2.9  | Create `admin.benchmarks` template             | `admin-benchmarks.ts`           |
| 2.10 | Create `admin.distributions` template          | `admin-distributions.ts`        |
| 2.11 | Create `admin.rmint-revenue` template          | `admin-rmint-revenue.ts`        |
| 2.12 | Create `restaurant.overview` template          | `restaurant-overview.ts`        |
| 2.13 | Create `restaurant.financials` template        | `restaurant-financials.ts`      |
| 2.14 | Create `restaurant.investors` template         | `restaurant-investors.ts`       |
| 2.15 | Create `restaurant.investor-detail` template   | `restaurant-investor-detail.ts` |
| 2.16 | Add all VIEW_ROUTES entries to use-view-state  | `use-view-state.ts`             |
| 2.17 | Verify all admin canvas views render correctly | Manual test                     |


**Deliverable:** Full admin experience via canvas. All views render with real data from API.

---

## 5. Phase 3: Agent Intelligence & Streaming

**Goal:** Connect Mastra agents to the canvas. Agent enhancement and freeform composition work.

### Sprint 3.1: Agent Infrastructure


| #   | Task                                               | Output File                                 |
| --- | -------------------------------------------------- | ------------------------------------------- |
| 3.1 | Create agent tools (admin-tools.ts)                | `src/lib/mastra/tools/admin-tools.ts`       |
| 3.2 | Create AdminAgent with tools                       | `src/lib/mastra/agents/admin-agent.ts`      |
| 3.3 | Create Mastra instance                             | `src/lib/mastra/index.ts`                   |
| 3.4 | Create agent-stream SSE route                      | `src/server/plugins/agent-stream.routes.ts` |
| 3.5 | Wire `useChat` in AgenticCanvas                    | `AgenticCanvas.tsx`                         |
| 3.6 | Implement agent-slot injection in resolve-document | `resolve-document.ts`                       |


### Sprint 3.2: Agent Bar + Freeform


| #    | Task                                                     | Output File                                |
| ---- | -------------------------------------------------------- | ------------------------------------------ |
| 3.7  | Build AgentBar component                                 | `src/features/agentic-canvas/AgentBar.tsx` |
| 3.8  | Add suggested prompts per view                           | `AgentBar.tsx`                             |
| 3.9  | Implement freeform composition (no template)             | `AgenticCanvas.tsx`                        |
| 3.10 | Test: agent enhances restaurant.financials with insights | --                                         |
| 3.11 | Test: "compare two restaurants" freeform query           | --                                         |
| 3.12 | Error handling: agent failure gracefully degrades        | --                                         |


**Deliverable:** Agent streams insights into template views. Agent Bar enables freeform queries. Agent composes ad-hoc documents with cards.

---

## 6. Phase 4: Investor & Chef Canvas

**Goal:** Build investor and chef canvases with their view templates and agents.

### Sprint 4.1: Investor Canvas


| #   | Task                                                  | Output File                                       |
| --- | ----------------------------------------------------- | ------------------------------------------------- |
| 4.1 | Create investor canvas page                           | `src/app/(agentic)/investor/[[...view]]/page.tsx` |
| 4.2 | Create InvestorAgent + tools                          | `investor-agent.ts`, `investor-tools.ts`          |
| 4.3 | Create `investor.browse` template                     | `investor-browse.ts`                              |
| 4.4 | Create `investor.portfolio` template                  | `investor-portfolio.ts`                           |
| 4.5 | Create `investor.profile` template + FormProfile card | `investor-profile.ts`, `FormProfile.tsx`          |
| 4.6 | Create `investor.banking` template + BankCard         | `investor-banking.ts`                             |
| 4.7 | Create `investor.wallet` template + WalletCard        | `investor-wallet.ts`                              |
| 4.8 | Update sidebar for investor routes                    | `sidebar.tsx`                                     |


### Sprint 4.2: Chef Canvas


| #    | Task                                             | Output File                                   |
| ---- | ------------------------------------------------ | --------------------------------------------- |
| 4.9  | Create chef canvas page                          | `src/app/(agentic)/chef/[[...view]]/page.tsx` |
| 4.10 | Create ChefAgent + tools                         | `chef-agent.ts`, `chef-tools.ts`              |
| 4.11 | Create `chef.dashboard` template                 | `chef-dashboard.ts`                           |
| 4.12 | Reuse investor profile/wallet templates for chef | Template registration                         |
| 4.13 | Update sidebar for chef routes                   | `sidebar.tsx`                                 |
| 4.14 | Remove all V4 legacy page files                  | Delete ~70 files                              |
| 4.15 | Remove CopilotKit dependencies                   | `package.json`                                |
| 4.16 | Full integration test: all three role canvases   | --                                            |


**Deliverable:** All three roles fully functional on agentic canvas. CopilotKit removed.

---

## 7. Phase 5: Lifecycle Plugin System

**Goal:** Implement the Lifecycle Plugin Architecture as the `restaurant.lifecycle` view.

### Sprint 5.1: Lifecycle Core


| #   | Task                           | Output File                               |
| --- | ------------------------------ | ----------------------------------------- |
| 5.1 | Install XState v5              | `package.json`                            |
| 5.2 | Define lifecycle types         | `src/lib/lifecycle/types.ts`              |
| 5.3 | Build PluginRegistry           | `src/lib/lifecycle/registry.ts`           |
| 5.4 | Build restaurant XState FSM    | `src/lib/lifecycle/restaurant-machine.ts` |
| 5.5 | Build document composer        | `src/lib/lifecycle/document-composer.ts`  |
| 5.6 | Build orchestrator + event bus | `src/lib/lifecycle/orchestrator.ts`       |
| 5.7 | Add lifecycle DB tables        | `src/db/schema.ts`                        |
| 5.8 | Create lifecycle API routes    | `src/server/plugins/lifecycle.routes.ts`  |


### Sprint 5.2: Plugins + Integration


| #    | Task                                                           | Output File                       |
| ---- | -------------------------------------------------------------- | --------------------------------- |
| 5.9  | Build FinancePlugin (migrate from V4 finance lib)              | `src/plugins/finance/index.ts`    |
| 5.10 | Build TokenPlugin                                              | `src/plugins/token/index.ts`      |
| 5.11 | Build CompliancePlugin                                         | `src/plugins/compliance/index.ts` |
| 5.12 | Build ChefPlugin                                               | `src/plugins/chef/index.ts`       |
| 5.13 | Build TreasuryPlugin                                           | `src/plugins/treasury/index.ts`   |
| 5.14 | Create plugin registry                                         | `src/plugins/_registry.ts`        |
| 5.15 | Wire `restaurant.lifecycle` view to plugin document composer   | `restaurant-lifecycle.ts`         |
| 5.16 | Dynamic onboarding wizard from plugin steps                    | Onboarding page update            |
| 5.17 | Test: full lifecycle document renders with all plugin sections | --                                |


**Deliverable:** Lifecycle document fully functional. Plugins render sections with mermaid diagrams, agent insights, and action links.

---

## 8. Phase 6: On-Chain Integration

**Goal:** Wire smart contracts into the agentic canvas via tools and cards.

### Sprint 6.1: On-Chain Cards + Tools


| #    | Task                                                             | Output File                             |
| ---- | ---------------------------------------------------------------- | --------------------------------------- |
| 6.1  | Export missing ABIs (TokenSale, ChefVesting, RevenueDistributor) | `make abi`                              |
| 6.2  | Build on-chain agent tools                                       | `src/lib/mastra/tools/onchain-tools.ts` |
| 6.3  | Build `TokenOverview` card                                       | `TokenOverview.tsx`                     |
| 6.4  | Build `ComplianceStatus` card                                    | `ComplianceStatus.tsx`                  |
| 6.5  | Build `VestingSchedule` card                                     | `VestingSchedule.tsx`                   |
| 6.6  | Build `SaleProgress` card                                        | `SaleProgress.tsx`                      |
| 6.7  | Build `RevenueClaim` card                                        | `RevenueClaim.tsx`                      |
| 6.8  | Add on-chain cards to lifecycle plugin sections                  | Plugin section.ts files                 |
| 6.9  | Test: agent reasons across on-chain + off-chain data             | --                                      |
| 6.10 | Test: wallet transaction flow (claim revenue, etc.)              | --                                      |


**Deliverable:** On-chain state visible in cards. Agent can analyze combined on-chain/off-chain data.

---

## 9. Phase 7: Polish & Production

**Goal:** Production readiness -- auth, testing, performance, deployment.

### Sprint 7.1: Auth + Security


| #   | Task                                                             |
| --- | ---------------------------------------------------------------- |
| 7.1 | Ensure auth guards on all canvas pages                           |
| 7.2 | Role-based view template access (admin can't see investor views) |
| 7.3 | Agent tool auth (pass user context to tool calls)                |
| 7.4 | Rate limiting on agent stream endpoint                           |
| 7.5 | Input sanitization on agent bar                                  |
| 7.6 | HMAC-signed role cookies (migrated from V4)                      |


### Sprint 7.2: Testing + Deployment


| #    | Task                                                            |
| ---- | --------------------------------------------------------------- |
| 7.7  | Unit tests for CardRegistry, ViewRegistry, resolve-document     |
| 7.8  | Integration tests for agent streaming pipeline                  |
| 7.9  | E2E tests: navigate between views, record sale, check lifecycle |
| 7.10 | Performance: view cache optimization, card lazy loading         |
| 7.11 | Responsive design: canvas + Agent Bar on mobile                 |
| 7.12 | Dark mode verification for all cards                            |
| 7.13 | Deploy to Vercel (or target platform)                           |
| 7.14 | Database migration in production                                |
| 7.15 | Contract deployment status check (Base Sepolia)                 |


**Deliverable:** Production-ready V5 application.

---

## 10. Risk Register


| Risk                                     | Impact                                       | Mitigation                                                    |
| ---------------------------------------- | -------------------------------------------- | ------------------------------------------------------------- |
| **Streamdown API breaking changes**      | Cards may not render                         | Pin version, test thoroughly                                  |
| **LLM latency for agent enhancement**    | Slow initial load for agent insights         | Template renders instantly; agent enhancement is non-blocking |
| **Agent hallucination in freeform mode** | Incorrect data in composed views             | Ground all responses in tool calls; validate card props       |
| **Card directive parsing edge cases**    | Malformed directives from agent              | Fallback to "unknown card" display; log errors                |
| **Mastra streaming compatibility**       | SSE format mismatch with useChat             | Test early in Phase 3; Vercel AI SDK has Mastra adapter       |
| **XState v5 complexity**                 | Lifecycle FSM may be over-engineered for MVP | Start with simple phase enum; add FSM in Phase 5              |
| **Missing ABIs**                         | On-chain cards fail                          | Export all ABIs in Phase 0 via `make abi`                     |
| **Database migration**                   | Schema changes may break existing data       | Run migrations on staging first; test rollback                |


---

*Previous: [07-MIGRATION-MAP.md](./07-MIGRATION-MAP.md)*

---

## Appendix: Document Suite Summary


| Doc                           | Lines     | Content                                               |
| ----------------------------- | --------- | ----------------------------------------------------- |
| `00-OVERVIEW.md`              | ~200      | Executive summary, core insight, architecture diagram |
| `01-AGENTIC-CANVAS.md`        | ~350      | Canvas component, Streamdown, rendering pipeline      |
| `02-CARD-SYSTEM.md`           | ~400      | Card registry, all 15 card specs                      |
| `03-VIEW-TEMPLATES.md`        | ~350      | View registry, all 15 template specs                  |
| `04-AGENT-ARCHITECTURE.md`    | ~400      | Role agents, tools, streaming, Agent Bar              |
| `05-SCREEN-CONSOLIDATION.md`  | ~300      | V4 78-page → V5 mapping                               |
| `06-ONCHAIN-INTEGRATION.md`   | ~350      | Smart contracts as tools and cards                    |
| `07-MIGRATION-MAP.md`         | ~350      | Code migration, deps, DB changes                      |
| `08-IMPLEMENTATION-PHASES.md` | ~300      | Sprint plan, risk register                            |
| **Total**                     | **~3000** | Complete implementable architecture                   |


