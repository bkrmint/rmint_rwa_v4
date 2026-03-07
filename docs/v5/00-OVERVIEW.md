# RMINT V5: Agentic Canvas Architecture -- Overview

**Version:** 5.0
**Date:** March 7, 2026
**Status:** Architecture Design
**Supersedes:** V4 (traditional screen-based architecture)
**Depends On:** `docs/LIFECYCLE_PLUGIN_ARCHITECTURE.md`, `docs/AI_AGENT_ARCHITECTURE.md`

---

## Table of Contents (This Document)

1. [Executive Summary](#1-executive-summary)
2. [V4 Problem Statement](#2-v4-problem-statement)
3. [Core Insight: Every View is a Document](#3-core-insight-every-view-is-a-document)
4. [Architecture Overview](#4-architecture-overview)
5. [The Five Layers](#5-the-five-layers)
6. [Technology Stack](#6-technology-stack)
7. [Document Index](#7-document-index)

---

## 1. Executive Summary

RMINT V5 replaces the traditional screen-per-route architecture with a **streaming Agentic Canvas** where AI agents compose every view as a living document, rendered by Streamdown, and enriched with embedded Card components for structured data and user actions.

V4 has **78 page.tsx files** across admin, investor, and chef roles. Most are either read-only data displays, placeholder stubs, or simple CRUD forms wired to API endpoints. The CopilotKit sidebar provides limited AI assistance on the investor role only, disconnected from the actual UI.

V5 consolidates this into:

| Layer | Count | What |
|-------|-------|------|
| Hard Screens | 5 | Login, Onboarding, KYC capture, Payment, Dev tools |
| Canvas Pages | 3 | One per role (admin, investor, chef) |
| View Templates | ~15 | Markdown templates with card slots and agent-enhancement markers |
| Card Components | ~15 | Reusable React components embedded in streamed documents |
| Role Agents | 3 | Mastra agents per role that compose and enhance views |
| Agent Bar | 1 | Persistent command interface replacing CopilotKit sidebar |

The Lifecycle Plugin Architecture (from `docs/LIFECYCLE_PLUGIN_ARCHITECTURE.md`) becomes one of the view templates within this system -- the most sophisticated one, but architecturally consistent with every other view.

### Key Outcomes

- **78 pages become 5 hard screens + 3 canvas pages**: Every CRUD/view screen is replaced by an agent-composed document
- **Agent IS the interface**: No separate copilot panel -- the agent composes the main content area
- **Cards for structure, agents for narrative**: Deterministic React components handle data/forms; agents handle layout, insights, and recommendations
- **Update one card, update every view**: A `data-table` card change propagates to every view that uses it
- **Ad-hoc views on demand**: Users can ask "compare restaurant A and B" and the agent composes a custom view
- **On-chain integration**: ERC-3643 contracts (RMOTToken, TokenFactory, IdentityRegistry, ComplianceModule, TokenSale, ChefVesting, RevenueDistributor) surface through agent tools and cards

---

## 2. V4 Problem Statement

### What V4 Has

```
78 page.tsx files across:
  /admin/*          -- ~35 pages (portfolio, onboarding, restaurant hub with 20+ sub-routes)
  /investor/*       -- ~20 pages (browse, portfolio, profile, KYC, bank, wallet)
  /chef/*           -- ~15 pages (dashboard, profile, KYC, wallet)
  /auth/*           -- ~5 pages (login, logout, role redirects)
  /public/*         -- ~3 pages (campaign, social share)

CopilotKit sidebar on investor role only
Mastra agent defined but not wired to any UI
Traditional fetch + React Query per-page data pattern
```

### What's Wrong

1. **Screen explosion**: Every data view is its own page.tsx with its own layout, data fetching, and component tree. Adding a new view means creating a new route, page file, sidebar link, and potentially new components.

2. **AI is bolted on, not integrated**: CopilotKit runs in a sidebar panel, disconnected from the main content. It can navigate and read context, but it cannot compose the interface itself. The Mastra agent exists in `src/lib/mastra/` but is not connected to anything.

3. **Massive placeholder surface**: ~30 of the 78 pages are placeholder stubs with `Coming Soon` cards. They exist as route reservations, not functional UI.

4. **Inconsistent patterns**: Some pages use React Query, some use direct fetch. Some have CopilotKit actions, most don't. Forms use a mix of react-hook-form, plain state, and various input libraries.

5. **Update amplification**: Changing how financial data is displayed means editing multiple page files (overview, financials, analytics, investor detail) that each render similar data differently.

6. **On-chain state is siloed**: Contract data (token info, compliance status, vesting schedules) lives in separate hook calls per-page. There's no unified view of on-chain + off-chain state.

7. **No streaming**: Every view is a static render. Data fetches, UI paints, done. No progressive disclosure, no real-time agent commentary, no streaming updates.

---

## 3. Core Insight: Every View is a Document

The Lifecycle Plugin Architecture established that a restaurant's lifecycle management interface should be a **streaming document**, not a dashboard of widgets. V5 extends this insight to the entire application:

> **Every view in RMINT is a living document composed by agents, rendered by Streamdown, and acted upon by users through embedded Card components.**

### What This Means in Practice

| User Action | V4 Behavior | V5 Behavior |
|-------------|-------------|-------------|
| Click "Portfolio" in sidebar | Load `/admin/portfolio` page.tsx | Agent composes portfolio document with stats-grid, data-table, chart cards |
| View restaurant financials | Load `/admin/restaurant/{id}/financials` page.tsx | Agent composes financial report with P&L card, chart card, form cards for recording sales/expenses |
| Ask "how is Sunset Grill doing?" | Type in CopilotKit sidebar, get text response | Agent composes a custom analysis document with KPI cards, charts, and narrative |
| Record an expense | Navigate to expenses page, fill form | Inline form card in the current financial document, agent confirms and updates narrative |
| Check token compliance | Navigate to compliance page (placeholder) | Compliance section in lifecycle document shows on-chain status via agent tools |
| Compare two restaurants | Not possible without manual tab switching | Agent composes side-by-side comparison document on demand |

### The Hybrid Model: Templates + Agent Enhancement

Pure freeform agent composition would be slow (LLM latency) and inconsistent (different layouts each time). V5 uses a hybrid:

1. **View Templates** provide the deterministic skeleton -- consistent layout, card placement, section structure
2. **Card Components** handle their own data fetching and rendering -- instant, reactive, independent
3. **Agent Enhancement** streams into designated slots -- insights, recommendations, anomaly alerts, narrative

This gives us:
- **Instant initial render** (template + cards)
- **Consistent layout** (template is deterministic)
- **Agent intelligence** (insights stream after initial paint)
- **Full flexibility** (ad-hoc queries bypass templates entirely)

---

## 4. Architecture Overview

```
+------------------------------------------------------------------+
|                     LAYER 5: AGENT BAR                            |
|                                                                   |
|  Persistent command interface at bottom of canvas.                |
|  Natural language input. Suggested actions. Context-aware.        |
|  Replaces CopilotKit sidebar entirely.                            |
+------------------------------------------------------------------+
|                     LAYER 4: AGENT COMPOSITION                    |
|                                                                   |
|  Mastra agents per role. Agent tools wrap API + on-chain calls.   |
|  Agents stream markdown with card directives into Streamdown.     |
|  Template-based for known views. Freeform for ad-hoc queries.     |
+------------------------------------------------------------------+
|                     LAYER 3: VIEW TEMPLATES                       |
|                                                                   |
|  ~15 markdown templates with card slots and agent-slot markers.   |
|  ViewRegistry maps route segments to templates.                   |
|  Templates are static files, trivial to edit.                     |
+------------------------------------------------------------------+
|                     LAYER 2: CARD SYSTEM                          |
|                                                                   |
|  ~15 reusable React components. Each handles own data + actions.  |
|  CardRegistry maps type strings to components.                    |
|  Streamdown custom directive: :::card[type]{props}:::             |
+------------------------------------------------------------------+
|                     LAYER 1: AGENTIC CANVAS                       |
|                                                                   |
|  Streamdown renderer. One per role (3 canvas page.tsx files).     |
|  Renders markdown + cards + mermaid + agent insights.             |
|  Action links (agent://) trigger mutations and navigation.        |
+------------------------------------------------------------------+
```

### Data Flow

```
1. User intent (sidebar click / agent bar command / action link)
2. AgentRouter resolves intent:
   a. Known view → load template from ViewRegistry
   b. Ad-hoc query → pass to agent for freeform composition
3. Template renders instantly with card placeholders
4. Cards mount, each fetches own data via React Query
5. Agent receives context + intent, calls tools (API + on-chain)
6. Agent streams enhancement into agent-slot markers
7. User sees: instant layout → data populates → agent insights stream in
8. User interacts with cards (forms, actions) → mutations fire → cards re-fetch
9. Agent observes mutations, may stream follow-up commentary
```

---

## 5. The Five Layers

### Layer 1: Agentic Canvas (doc: `01-AGENTIC-CANVAS.md`)

The rendering surface. A single `AgenticCanvas` React component that:
- Renders Streamdown with registered card components
- Handles `agent://` action link protocol
- Manages view state (current template, scroll position, history)
- Provides streaming connection to the role agent

Three instances: `/admin/[[...view]]/page.tsx`, `/investor/[[...view]]/page.tsx`, `/chef/[[...view]]/page.tsx`

### Layer 2: Card System (doc: `02-CARD-SYSTEM.md`)

Reusable React components embedded in Streamdown documents via `:::card[type]{props}:::` directives:

- **Data cards**: stats-grid, data-table, pnl-table
- **Visualization cards**: chart, mermaid (via Streamdown plugin)
- **Form cards**: form-sale, form-expense, form-profile
- **Action cards**: action-group, status-badge
- **Domain cards**: lifecycle-strip, investor-card, portfolio-card, wallet-card, bank-card
- **On-chain cards**: token-overview, compliance-status, vesting-schedule, sale-progress, revenue-claim

Each card handles its own React Query data fetching, mutations, loading/error states.

### Layer 3: View Templates (doc: `03-VIEW-TEMPLATES.md`)

Markdown files with card slots and agent-enhancement markers:

```markdown
# {restaurantName} -- Financial Overview

:::card[stats-grid]{source="finance-summary" restaurantId="{restaurantId}"}:::

## Profit & Loss

:::card[pnl-table]{restaurantId="{restaurantId}" period="mtd"}:::

<!-- agent-slot: financial-insight -->

## Recent Sales

:::card[data-table]{source="restaurant-sales" restaurantId="{restaurantId}" limit="5"}:::
```

ViewRegistry maps URL segments to templates. Templates are static `.md` files.

### Layer 4: Agent Composition (doc: `04-AGENT-ARCHITECTURE.md`)

Mastra agents per role with tools that wrap API endpoints and on-chain reads:

- **AdminAgent**: restaurant management, lifecycle, finance, compliance, on-chain operations
- **InvestorAgent**: portfolio advisory, investment analysis, bank/wallet guidance
- **ChefAgent**: operations, sales reporting, performance analysis

Agents stream markdown into the canvas. For template-based views, they fill agent-slot markers. For ad-hoc queries, they compose freeform documents using cards.

### Layer 5: Agent Bar (doc: `04-AGENT-ARCHITECTURE.md`)

Persistent bottom bar replacing CopilotKit:
- Text input for natural language commands
- Suggested action chips based on current view context
- Responses stream into the canvas (not a separate panel)
- Context-aware: knows current view, entity, role, on-chain state

---

## 6. Technology Stack

### Kept from V4

| Technology | Purpose | Notes |
|------------|---------|-------|
| **Next.js 14 App Router** | Framework | Same version, fewer pages |
| **Bun** | Runtime | Same |
| **ElysiaJS** | API layer | Same routes, now also exposed as agent tools |
| **Drizzle ORM + PostgreSQL** | Database | Same schema + lifecycle tables |
| **Tailwind CSS v4 + shadcn/ui** | Styling | Cards use shadcn primitives |
| **Jotai** | Client state | Canvas state, agent state |
| **React Query** | Server state | Per-card data fetching |
| **Viem** | Blockchain client | On-chain reads/writes |
| **Foundry** | Contract toolchain | Unchanged |
| **Mastra** | Agent framework | Upgraded from unused to core |
| **Vercel AI SDK** | Streaming | `useChat`, `streamText` |
| **react-hook-form + zod** | Forms | Inside form cards |
| **Recharts** | Charts | Inside chart cards |

### New in V5

| Technology | Purpose | Replaces |
|------------|---------|----------|
| **Streamdown** | Streaming markdown renderer | Static page.tsx renders |
| **@streamdown/mermaid** | Mermaid diagram support | N/A (new capability) |
| **@streamdown/code** | Code block rendering | N/A |
| **XState v5** | Lifecycle state machine | Manual status enum |

### Removed in V5

| Technology | Reason |
|------------|--------|
| **CopilotKit** (`@copilotkit/react-core`, `@copilotkit/react-ui`, `@copilotkit/runtime`) | Replaced by native Mastra agents + Agent Bar |
| **@anthropic-ai/sdk** (direct) | Use through Mastra / Vercel AI SDK instead |

### Smart Contract Suite (Unchanged)

| Contract | Standard | Purpose |
|----------|----------|---------|
| **RMOTToken** | ERC-3643 | Restaurant equity token |
| **TokenFactory** | Custom | Deploys full suite per restaurant |
| **IdentityRegistry** | Custom | On-chain KYC whitelist |
| **ComplianceModule** | Custom | Transfer restrictions (Reg D, jurisdictions) |
| **TokenSale** | Custom | USDC to RMOT purchases |
| **ChefVesting** | Custom | RMOT vesting with cliff + linear |
| **RevenueDistributor** | Custom | Epoch-based USDC distribution to holders |

Contracts are NOT modified in V5. The integration layer changes: contract reads/writes become agent tools and card data sources instead of per-page hook calls.

---

## 7. Document Index

This architecture is split across 9 documents. Each is self-contained but references others.

| # | Document | Content | Depends On |
|---|----------|---------|------------|
| **00** | `00-OVERVIEW.md` (this file) | Executive summary, problem statement, core insight, architecture overview | -- |
| **01** | `01-AGENTIC-CANVAS.md` | Canvas component, Streamdown config, rendering pipeline, action link protocol | 00 |
| **02** | `02-CARD-SYSTEM.md` | CardRegistry, all card component specs with TypeScript types and examples | 01 |
| **03** | `03-VIEW-TEMPLATES.md` | ViewRegistry, all view template specs with full markdown examples | 01, 02 |
| **04** | `04-AGENT-ARCHITECTURE.md` | Role agents, agent tools, streaming pipeline, Agent Bar component | 01, 02, 03 |
| **05** | `05-SCREEN-CONSOLIDATION.md` | V4 78-page inventory mapped to V5, new route structure | 00, 03 |
| **06** | `06-ONCHAIN-INTEGRATION.md` | ERC-3643 contracts as agent tools and cards | 02, 04 |
| **07** | `07-MIGRATION-MAP.md` | V4 code to migrate, new dependencies, DB changes | All |
| **08** | `08-IMPLEMENTATION-PHASES.md` | Sprint-by-sprint build plan | All |

### Related V4 Documents

- `docs/LIFECYCLE_PLUGIN_ARCHITECTURE.md` -- The lifecycle plugin system becomes the `restaurant.lifecycle` view template. Its plugin-agent architecture integrates directly into V5's agent layer.
- `docs/AI_AGENT_ARCHITECTURE.md` -- V4's AI agent design; superseded by V5's native agent composition.
- `docs/ELYSIA_BUN_ARCHITECTURE.md` -- API architecture; unchanged in V5, endpoints become agent tools.

---

*Next: [01-AGENTIC-CANVAS.md](./01-AGENTIC-CANVAS.md) -- The rendering surface*
