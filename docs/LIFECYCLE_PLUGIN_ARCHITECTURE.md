# RMINT Lifecycle Plugin Architecture

**Version:** 2.0
**Date:** March 7, 2026
**Status:** Architecture Design
**Depends On:** `docs/LAUNCH_PLAN.md`, `docs/AI_AGENT_ARCHITECTURE.md`, `docs/ELYSIA_BUN_ARCHITECTURE.md`

---

## Table of Contents

1. [Executive Summary](#1-executive-summary)
2. [Problem Statement](#2-problem-statement)
3. [Core Insight: The Lifecycle Document](#3-core-insight-the-lifecycle-document)
4. [Architecture Overview](#4-architecture-overview)
5. [Layer 1: Entity Lifecycle State Machine](#5-layer-1-entity-lifecycle-state-machine)
6. [Layer 2: Plugin-Agent System](#6-layer-2-plugin-agent-system)
7. [Layer 3: Orchestration & Event Bus](#7-layer-3-orchestration--event-bus)
8. [Layer 4: Lifecycle Document (Streamdown)](#8-layer-4-lifecycle-document-streamdown)
9. [Restaurant Context: One Lifecycle Per Entity](#9-restaurant-context-one-lifecycle-per-entity)
10. [Dynamic Onboarding](#10-dynamic-onboarding)
11. [Database Design](#11-database-design)
12. [API Design](#12-api-design)
13. [File Structure](#13-file-structure)
14. [Plugin Development Guide](#14-plugin-development-guide)
15. [Implementation Phases](#15-implementation-phases)
16. [Appendix: Why Not a Visual Canvas](#16-appendix-why-not-a-visual-canvas)
17. [Appendix: Research & Prior Art](#17-appendix-research--prior-art)

---

## 1. Executive Summary

The RMINT platform manages restaurants through a multi-month lifecycle: from entity creation, through compliance/token/finance provisioning, buildout with chef onboarding and treasury setup, to active operations with POS integration and revenue distribution.

This document defines a **Lifecycle Plugin Architecture** built on a single core insight:

> **The lifecycle of a restaurant is a living document. Not a canvas. Not a dashboard. A document that agents write, the system renders, and admins read and act on.**

Each restaurant has its own **lifecycle context** -- a unique instance of a state machine, a set of enabled plugins, and a streaming document that tells the complete story of that restaurant's journey. AI agents are not separate from plugins; they are embedded within them. A plugin IS its domain logic + its agent intelligence + its document section.

The document is rendered using **Streamdown** -- a markdown streaming renderer designed for AI applications. Mermaid diagrams embedded in the document provide visual dependency graphs. Tables show structured data. Agent commentary streams in real-time. Action links allow admins to trigger state transitions directly from the document.

The system still performs topological dependency sorting, state machine validation, prerequisite checking, and all the formal lifecycle management -- but the **interface is a document**, not a node editor.

### Key Outcomes

- **One plugin file = one capability**: hooks + agent + document section + routes + onboarding steps
- **One document per restaurant**: the lifecycle document IS the management interface
- **Agents execute, not just advise**: each plugin's embedded agent can trigger FSM events
- **Mermaid for visual flow**: dependency graphs render inline in the document, no separate canvas
- **Streamdown for rendering**: streaming, interactive, exportable, searchable, accessible
- **Open for extension**: new plugin registers itself, the document and onboarding automatically include it

---

## 2. Problem Statement

### What Exists Today

```
src/app/(dashboard)/admin/restaurants/onboard/
  step1/page.tsx   -- Tokenization form (no persistence between steps)
  step2/page.tsx   -- Review with hardcoded mock data
  step3/page.tsx   -- Hardcodes provisionRestaurant(), seeds finance only

src/db/schema.ts   -- restaurants.status enum: PROVISIONING|BUILDOUT|OPERATING|PAUSED|ARCHIVED

src/lib/finance/   -- Standalone finance module, not pluggable
```

### What's Wrong

1. **Hardcoded coupling**: Step 3 directly calls `provisionRestaurant()`. Adding any new domain requires modifying this file.
2. **No dependency awareness**: Finance doesn't know about compliance. Token doesn't know about treasury.
3. **No lifecycle visibility**: Admin has no way to see the full picture -- what's done, what's blocked, what's next.
4. **No agent integration**: AI agents from `AI_AGENT_ARCHITECTURE.md` have no formal hook into lifecycle events.
5. **No extensibility**: Every new domain means modifying multiple files across multiple directories.
6. **No audit trail**: Status changes are manual. No event history. No explanation of WHY things happened.

---

## 3. Core Insight: The Lifecycle Document

### Why a Document, Not a Canvas

A React Flow canvas shows you **boxes and arrows**. A document tells you a **story**.

When an admin manages a restaurant lifecycle, they need:

| Need | Canvas Gives You | Document Gives You |
|---|---|---|
| Current status | Colored dots on nodes | Prose: "Token deployment submitted 2 minutes ago. Estimated confirmation: 30 seconds." |
| What's blocked | Red node, maybe a tooltip | "Treasury setup is waiting for token deployment to complete. Once the contract is deployed, I'll guide you through Safe configuration (~15 min)." |
| Why something failed | Red node with error code | "Compliance verification failed because the registered agent address (0xABC...) doesn't match the SPV entity on file. Update the agent address in Step 2 to continue." |
| What to do next | Hovering over nodes | Numbered action list: "1. Wait for token deployment. 2. Start treasury setup. 3. Recruit chef (can start now, independent)." |
| Audit trail | Separate log view | Event history table embedded at the bottom of the document |
| AI recommendations | Badge on a node | Inline agent commentary: "Operations Agent: Revenue forecast for Month 1 based on comparable restaurants suggests a $12K-$18K range. Consider setting conservative budget targets." |

The document is also:

- **Searchable** -- CMD+F works. Try that on a canvas.
- **Exportable** -- Copy as markdown, render as PDF, share with investors or lawyers.
- **Streamable** -- Agent insights update in real-time as they analyze.
- **Accessible** -- Works on any device, any screen size. No canvas rendering issues on mobile.
- **Version-controlled** -- Snapshots of the document at each phase transition become part of the audit trail.

### Mermaid for When You Need Visual Flow

The document is not purely text. Mermaid diagrams are embedded inline via Streamdown's `@streamdown/mermaid` plugin. These render as interactive diagrams (pan, zoom, fullscreen, copy, download as SVG) directly within the document:

```
## Phase Progress

\`\`\`mermaid
graph LR
    A["Draft ✅"] --> B["Provisioning ✅"]
    B --> C["Buildout 🔄"]
    C --> D["Operating"]
    style C stroke:#3b82f6,stroke-width:3px
\`\`\`

## Plugin Dependencies

\`\`\`mermaid
graph TB
    compliance["Compliance ✅"] --> token["Token ⏳"]
    compliance --> finance["Finance ✅"]
    finance --> treasury["Treasury ⬜"]
    token --> treasury
    chef["Chef ⬜"] --> pos["POS ⬜"]
\`\`\`
```

This gives you the visual dependency graph WITHOUT a separate canvas component, React Flow, dagre layouts, or custom node types. Streamdown handles rendering, pan/zoom, fullscreen viewing, and SVG export automatically.

### Plugin + Agent = One Unit

In the previous design, plugins and agents were separate layers. Plugins provided hooks; agents provided advice. This created an artificial boundary.

The new design merges them: **a plugin IS its domain logic + its agent intelligence + its document section.** The agent doesn't just observe the plugin -- it is part of the plugin. It can read plugin state, write to the document, AND trigger FSM events.

```
BEFORE:                              AFTER:
┌─────────────┐  ┌──────────────┐   ┌──────────────────────────┐
│ Plugin       │  │ Agent        │   │ Plugin-Agent Unit         │
│ (hooks,      │  │ (advisory,   │   │                           │
│  routes,     │  │  tools,      │   │  hooks (deterministic)    │
│  UI steps)   │  │  prompts)    │   │  agent (tools + execute)  │
│              │  │              │   │  document (section render) │
│ talks to →   │  │ ← reads     │   │  routes (API)             │
│ agent via    │  │   plugin     │   │  onboarding (steps)       │
│ tool defs    │  │   state      │   │                           │
└─────────────┘  └──────────────┘   └──────────────────────────┘
   Separate          Separate              Unified
```

---

## 4. Architecture Overview

Four layers, same as before, but Layer 4 is now a document instead of a canvas, and Layer 2 merges plugins with agents:

```
┌─────────────────────────────────────────────────────────────────────────┐
│                 LAYER 4: LIFECYCLE DOCUMENT (Streamdown)                 │
│                                                                         │
│   Each restaurant has a living document composed from plugin sections.   │
│   Mermaid diagrams for visual flow. Agent commentary streamed live.     │
│   Action links for triggering transitions. Exportable as markdown/PDF.  │
│                                                                         │
├─────────────────────────────────────────────────────────────────────────┤
│                 LAYER 3: ORCHESTRATION & EVENT BUS                       │
│                                                                         │
│   Deterministic: FSM guards, plugin hooks, prerequisite checks.         │
│   Event bus: lifecycle events published to all plugin-agents.           │
│   Agents can execute (trigger FSM events), not just advise.            │
│                                                                         │
├─────────────────────────────────────────────────────────────────────────┤
│                 LAYER 2: PLUGIN-AGENT SYSTEM                            │
│                                                                         │
│   PluginRegistry: register, resolve dependencies, topological sort.     │
│   Each plugin-agent: hooks + agent + document section + routes + steps. │
│   Plugins: Finance, Token, Compliance, Chef, Treasury, POS, ...        │
│                                                                         │
├─────────────────────────────────────────────────────────────────────────┤
│                 LAYER 1: ENTITY LIFECYCLE FSM                           │
│                                                                         │
│   XState v5 state machine per entity (restaurant).                     │
│   Phases: DRAFT → PROVISIONING → BUILDOUT → OPERATING → PAUSED/ARCHIVED│
│   Persisted to DB (JSONB), rehydrated per request, event-sourced.       │
│                                                                         │
└─────────────────────────────────────────────────────────────────────────┘
```

### Data Flow

```
1. Admin opens /admin/restaurants/:id/lifecycle
2. Server loads restaurant lifecycle state from DB (FSM snapshot + plugin states)
3. Each plugin-agent renders its document section from the current state
4. Sections composed into full lifecycle markdown
5. Streamdown renders the markdown with mermaid diagrams, tables, agent insights
6. Admin clicks an action link (e.g., "Start Treasury Setup")
7. Action link triggers a lifecycle event → sent to event bus
8. FSM validates and transitions → plugin hooks execute → state persisted
9. Document re-renders with updated state
10. Meanwhile, agents stream new insights based on the transition (async)
```

---

## 5. Layer 1: Entity Lifecycle State Machine

### XState v5

Identical to v1.0 of this document. The FSM layer is unchanged because it is independent of the presentation layer.

- **Deterministic**: Every transition is explicit, guarded, auditable
- **Persistent**: State snapshots serialize to JSON, store in DB JSONB, rehydrate per request
- **Parallel states**: Plugins within a phase run concurrently as orthogonal regions
- **Event-sourced**: Every transition appended to `lifecycle_events` for audit trail

### Restaurant State Machine Phases

```
DRAFT → PROVISIONING → BUILDOUT → OPERATING → PAUSED → ARCHIVED
                                      ↑          │
                                      └──────────┘ (RESUME)
```

Within PROVISIONING:
```
PluginInit → PluginSetup → PluginVerify → PROVISIONING_COMPLETE (auto)
```

Within BUILDOUT:
```
[Parallel per-plugin sub-states]
Each plugin: pending → configuring → ready
When all required plugins ready → BuildoutReview → OPEN_RESTAURANT
```

### Context Shape

```typescript
interface RestaurantLifecycleContext {
  restaurantId: string;
  restaurantName: string;
  enabledPlugins: string[];
  pluginStates: Record<string, {
    status: PluginStatus;
    config: Record<string, unknown>;
    errors: string[];
    lastUpdated: string;
  }>;
  completedSteps: string[];
  currentPhase: RestaurantPhase;
  phaseEnteredAt: string;
  metadata: Record<string, unknown>;
}
```

### Event Types

```typescript
type RestaurantLifecycleEvent =
  | { type: 'START_ONBOARDING'; plugins: string[] }
  | { type: 'PLUGIN_PROVISIONED'; pluginId: string; result: ProvisionResult }
  | { type: 'PLUGIN_FAILED'; pluginId: string; error: string }
  | { type: 'PLUGIN_CONFIGURED'; pluginId: string; config: Record<string, unknown> }
  | { type: 'PLUGIN_READY'; pluginId: string }
  | { type: 'PROVISIONING_COMPLETE' }
  | { type: 'OPEN_RESTAURANT' }
  | { type: 'PAUSE'; reason: string }
  | { type: 'RESUME' }
  | { type: 'ARCHIVE'; reason: string }
  | { type: 'STEP_COMPLETED'; stepId: string; data: Record<string, unknown> }
  | { type: 'AGENT_ACTION'; agentId: string; pluginId: string; action: string; data: unknown };
```

### Persistence

On every state transition:
1. Serialize XState snapshot to JSON
2. Upsert `restaurants.lifecycle_state` JSONB column
3. Append event to `lifecycle_events` table (audit)
4. Bump `lifecycle_snapshots.version` for optimistic concurrency

---

## 6. Layer 2: Plugin-Agent System

### The Unified Plugin-Agent Contract

Each plugin is a self-contained domain unit that brings its own execution logic, agent intelligence, and document rendering:

```typescript
// src/lib/lifecycle/types.ts

interface LifecyclePlugin {
  // ── Identity ──
  id: string;                              // 'finance', 'token', 'compliance'
  name: string;                            // 'Financial Module'
  version: string;                         // '1.0.0'
  description: string;
  icon: string;                            // Lucide icon name

  // ── Lifecycle Relevance ──
  phases: RestaurantPhase[];               // Which phases this plugin is active in
  requiredInPhases: RestaurantPhase[];     // Phases where this plugin MUST complete

  // ── Dependencies ──
  dependencies: string[];                  // Other plugin IDs (topological sort input)
  prerequisites: Prerequisite[];           // External conditions that must be true

  // ── Deterministic Hooks (FSM execution layer) ──
  hooks: {
    onProvision?: (ctx: PluginContext) => Promise<ProvisionResult>;
    onActivate?: (ctx: PluginContext) => Promise<void>;
    onDeactivate?: (ctx: PluginContext) => Promise<void>;
    onPhaseTransition?: (from: RestaurantPhase, to: RestaurantPhase, ctx: PluginContext) => Promise<void>;
    onRollback?: (ctx: PluginContext) => Promise<void>;
  };

  // ── Embedded Agent (intelligence layer) ──
  agent: {
    systemPrompt: string;                  // Agent personality and domain knowledge
    tools: AgentToolDefinition[];          // Mastra tools the agent can call
    canExecute: boolean;                   // Can this agent trigger FSM events?
    monitoringInterval?: number;           // For OPERATING phase: how often agent checks (ms)
  };

  // ── Document Section (presentation layer) ──
  document: {
    renderSection: (ctx: PluginContext, state: PluginState) => LifecycleSection;
    renderMermaid?: (ctx: PluginContext, state: PluginState) => string | null;
  };

  // ── Onboarding Steps ──
  onboardingSteps?: OnboardingStep[];

  // ── API Routes ──
  routes?: (app: Elysia) => Elysia;
}
```

### LifecycleSection: What a Plugin Writes to the Document

```typescript
interface LifecycleSection {
  pluginId: string;
  title: string;                           // Section heading
  statusEmoji: string;                     // ✅ 🔄 ⏳ ⬜ ❌
  status: PluginStatus;
  body: string;                            // Markdown content
  agentInsight?: string;                   // Agent commentary (can be streamed)
  actions: SectionAction[];                // Actions the admin can take
  subsections?: LifecycleSection[];        // Nested sections for complex plugins
}

interface SectionAction {
  label: string;                           // "Start Treasury Setup"
  event: RestaurantLifecycleEvent;         // FSM event to send
  variant: 'primary' | 'secondary' | 'destructive';
  requiresConfirmation?: boolean;
  disabled?: boolean;
  disabledReason?: string;
}
```

### How the Document is Composed

The lifecycle document is NOT a monolithic template. It is **composed** from individual plugin sections:

```typescript
function composeLifecycleDocument(
  restaurant: Restaurant,
  lifecycleState: RestaurantLifecycleContext,
  plugins: LifecyclePlugin[],
  pluginStates: Record<string, PluginState>,
): string {
  const sections: string[] = [];

  // 1. Header
  sections.push(renderHeader(restaurant, lifecycleState));

  // 2. Phase progress (mermaid)
  sections.push(renderPhaseProgress(lifecycleState));

  // 3. Dependency graph (mermaid) -- generated from topological sort
  sections.push(renderDependencyGraph(plugins, pluginStates));

  // 4. Each plugin's section (rendered by the plugin itself)
  const ordered = registry.resolve(lifecycleState.enabledPlugins);
  for (const plugin of ordered) {
    const state = pluginStates[plugin.id];
    const section = plugin.document.renderSection(
      { restaurantId: restaurant.id, phase: lifecycleState.currentPhase, ... },
      state,
    );
    sections.push(renderSection(section));
  }

  // 5. What's Next (generated from FSM + plugin states)
  sections.push(renderWhatsNext(lifecycleState, plugins, pluginStates));

  // 6. Event History (from lifecycle_events table)
  sections.push(renderEventHistory(events));

  return sections.join('\n\n---\n\n');
}
```

### Example: What the Lifecycle Document Looks Like

For a restaurant in the BUILDOUT phase:

```markdown
# Sunset Grill -- Restaurant Lifecycle

**Phase**: BUILDOUT  |  **Entered**: March 5, 2026  |  **Plugins**: 5 enabled (3 ready, 1 deploying, 1 pending)

---

## Phase Progress

```mermaid
graph LR
    A["1. Draft ✅"] --> B["2. Provisioning ✅"]
    B --> C["3. Buildout 🔄"]
    C --> D["4. Operating"]
    style C stroke:#3b82f6,stroke-width:3px
```

## Plugin Dependencies

```mermaid
graph TB
    compliance["Compliance ✅"] --> token["Token ⏳"]
    compliance --> finance["Finance ✅"]
    finance --> treasury["Treasury ⬜"]
    token --> treasury
    chef["Chef ✅"] --> pos["POS ⬜"]
```

---

## ✅ Compliance & KYC -- Ready

KYC/AML configuration complete. Identity Registry deployed at `0x7a3B...e91F` on Base Sepolia.

- **Jurisdiction**: United States
- **Accreditation**: Reg D 506(c)
- **Whitelisted investors**: 12
- **Transfer restrictions**: 12-month lockup, accredited only

> 🤖 **Compliance Agent**: All 12 whitelisted investors have valid accreditation.
> Next SAR review scheduled for March 15. No suspicious activity detected.

---

## ✅ Financial Module -- Ready

Chart of accounts provisioned (47 accounts). Double-entry ledger initialized.

- **Fiscal year**: Calendar (Jan-Dec)
- **Currency**: USD
- **Build budget**: $500,000
- **Budget lines**: 7 categories seeded

> 🤖 **Treasury Agent**: Finance module ready for operations. I recommend setting up
> budget alerts for buildout expenses -- restaurants typically overshoot buildout
> budgets by 15-20%. [Set up budget alerts →](lifecycle://finance/configure-alerts)

---

## ⏳ Token & Securities -- Deploying

RMOT Token: **SNG** (Sunset Grill). Supply: 30,000. Standard: ERC-3643.

Contract deployment transaction submitted.

| Field | Value |
|-------|-------|
| Transaction | `0xabc123...def456` |
| Submitted | 2 minutes ago |
| Estimated confirmation | ~30 seconds |
| Gas cost | $0.02 (gasless via paymaster) |

> 🤖 **Transaction Agent**: Deployment transaction is in the mempool. Confirmation
> expected within 30 seconds. Once confirmed, I'll verify the contract and register
> it with the Identity Registry automatically.

---

## ⬜ Treasury & Distribution -- Waiting

*Depends on: Token (deploying), Finance (ready)*

Gnosis Safe not yet configured. Waiting for token deployment to complete.

> 🤖 **Treasury Agent**: Once the token contract deploys (~30 seconds), I'll guide
> you through Safe configuration. Estimated time: 15 minutes. You'll need the
> operator wallet address and at least 2 signers for the multi-sig.

**Actions:**
- [ ] [Start Treasury Setup](lifecycle://treasury/configure) *(available after token deploys)*

---

## ✅ Chef & Operations -- Ready

- **Chef**: Marco Rossi (wallet: `0xChef...123`)
- **Vesting**: 30% over 4 years, 1-year cliff
- **Role**: Co-owner / Head Chef

> 🤖 **Operations Agent**: Chef profile complete. Marco's vesting schedule is
> configured. Once the restaurant reaches OPERATING phase, I'll start providing
> daily operational briefings and menu optimization suggestions.

---

## ⬜ POS Integration -- Not Started

*Depends on: Chef (ready)*

No POS system connected yet. This plugin is optional for launch.

> 🤖 **Operations Agent**: POS integration is optional but recommended before
> opening. Square, Toast, and Clover are supported. Say "connect POS" in chat
> to start the setup process.

**Actions:**
- [ ] [Connect POS System](lifecycle://pos/configure)
- [ ] [Skip for now](lifecycle://pos/skip) *(can be added after launch)*

---

## What's Next

1. ⏳ Wait for token deployment to complete (~30 seconds)
2. 🔜 Configure Treasury Safe (15 min, available after token deploys)
3. ✅ Chef onboarding complete -- no action needed
4. ⭐ **When token + treasury are ready** → Review & advance to OPERATING

> 🤖 **Orchestrator**: 3 of 5 required plugins are ready. Token deployment is the
> current bottleneck. Treasury can begin immediately after. Estimated time to
> OPERATING readiness: **20-30 minutes**.

---

## Event History

| Time | Event | Plugin | Details |
|------|-------|--------|---------|
| Mar 7, 14:32 | PLUGIN_READY | chef | Chef profile completed |
| Mar 7, 14:30 | PLUGIN_READY | finance | Chart of accounts provisioned |
| Mar 7, 14:28 | PLUGIN_READY | compliance | Identity Registry deployed |
| Mar 7, 14:25 | TOKEN_DEPLOY_STARTED | token | tx: 0xabc123... |
| Mar 7, 14:20 | PROVISIONING_COMPLETE | system | 5 plugins resolved |
| Mar 7, 14:15 | START_ONBOARDING | system | Plugins: finance, token, compliance, chef, treasury |
```

This single document tells the complete story. The mermaid diagrams provide visual flow. The agent insights provide intelligence. The action links provide interactivity. The event history provides audit trail. And it's all just markdown.

### Plugin Registry

The registry is unchanged from v1.0 -- it handles dependency resolution via topological sort, onboarding step collection, and route assembly. The new method is `composeDocument()`:

```typescript
class PluginRegistry {
  private plugins = new Map<string, LifecyclePlugin>();

  register(plugin: LifecyclePlugin): void;
  get(id: string): LifecyclePlugin | undefined;
  getAll(): LifecyclePlugin[];

  // Dependency resolution
  resolve(pluginIds: string[]): {
    ordered: LifecyclePlugin[];
    graph: Map<string, string[]>;
    missing: string[];
    cycles: string[][];
  };

  // Document composition
  composeDocument(
    restaurant: Restaurant,
    lifecycleState: RestaurantLifecycleContext,
    events: LifecycleEvent[],
  ): string;

  // Mermaid generation from dependency graph
  toDependencyMermaid(
    pluginIds: string[],
    pluginStates: Record<string, PluginState>,
  ): string;

  // Onboarding, routes, agent tools
  getOnboardingSteps(pluginIds: string[]): OnboardingStep[];
  getAgentTools(pluginIds: string[]): AgentToolDefinition[];
  getRoutes(pluginIds: string[]): ((app: Elysia) => Elysia)[];
}
```

### Dependency Graph

Topological sort drives both execution order AND the mermaid diagram:

```
                    ┌──────────────┐
                    │   entity     │  (built-in, always present)
                    │   basics     │
                    └──────┬───────┘
                           │
              ┌────────────┼────────────┐
              │            │            │
     ┌────────▼──────┐  ┌─▼──────────┐ │
     │  compliance   │  │   chef      │ │
     └───┬───────┬───┘  └─────┬──────┘ │
         │       │             │        │
    ┌────▼───┐ ┌─▼──────────┐ │   ┌────▼───────┐
    │ token  │ │  finance    │ │   │  (future)  │
    └───┬────┘ └──┬──────────┘ │   └────────────┘
        │         │            │
        └────┬────┘       ┌────▼──────┐
             │            │   POS     │
        ┌────▼────┐       └───────────┘
        │treasury │
        └─────────┘
```

The registry's `toDependencyMermaid()` method converts this graph into a mermaid string with status indicators per node, which Streamdown renders as an interactive diagram.

---

## 7. Layer 3: Orchestration & Event Bus

### Agents Execute, Not Just Advise

The key change from v1.0: agents are no longer purely advisory. Each plugin-agent has a `canExecute` flag. When `true`, the agent can trigger FSM events directly (with audit logging). This is safe because:

1. The FSM still validates every event via guards -- an agent cannot force an invalid transition
2. Every agent-triggered event is logged with `triggered_by: 'agent:{pluginId}'` in the audit trail
3. High-risk events (OPEN_RESTAURANT, ARCHIVE, token deployment) still require human confirmation
4. The agent's `canExecute` flag is per-plugin, so compliance-agent can auto-execute whitelist additions but not restaurant archival

### Event Flow

```
Lifecycle Event (from admin action, agent action, or system trigger)
    │
    ├─── Validate via FSM guards
    │    (reject if invalid transition)
    │
    ├─── Execute plugin hooks (deterministic, synchronous)
    │    onProvision(), onActivate(), onPhaseTransition()
    │
    ├─── Persist state to DB
    │    (lifecycle_state JSONB + lifecycle_events append)
    │
    ├─── Publish to event bus
    │    │
    │    ├── Each plugin-agent receives the event
    │    │   → Agent updates its document section
    │    │   → Agent may trigger follow-up events (if canExecute)
    │    │
    │    └── Document re-composition triggered
    │        → All plugin sections re-rendered from new state
    │        → Streamdown re-renders on the client
    │
    └─── Return updated lifecycle document to client
```

### When Deterministic Hooks vs Agent Intelligence Act

| Concern | Deterministic Hooks | Plugin Agent |
|---|---|---|
| State transitions | Guards enforce valid transitions | Can trigger transitions (if `canExecute`) |
| Plugin provisioning | Hook executes setup logic | Monitors, reports progress, handles errors |
| Prerequisite checks | Hard gates (boolean check) | Explains what's missing in prose |
| Phase advancement | All required plugins must be ready | Suggests timing, flags risks |
| Revenue distribution | Deterministic math (30/30/30/10) | Recommends timing, forecasts amounts |
| Risk monitoring | N/A (not a state concern) | Scores health, sends early warnings |
| Document section | N/A | Writes the section content and insights |
| Error recovery | `onRollback()` hook | Diagnoses root cause, suggests fix in document |

---

## 8. Layer 4: Lifecycle Document (Streamdown)

### Technology: Streamdown

Streamdown (v2.4.0, 1.2M weekly npm downloads) is a React markdown renderer designed for streaming AI content. It provides:

- **Streaming carets**: Visual indicator that content is generating
- **Mermaid diagrams**: Interactive (pan, zoom, fullscreen, copy, download SVG) via `@streamdown/mermaid`
- **GFM tables**: With copy (CSV/TSV/Markdown) and download buttons
- **Code blocks**: Syntax highlighting via Shiki, copy/download
- **Custom components**: Override any markdown element with React components
- **Security**: `rehype-sanitize` and `rehype-harden` for safe rendering
- **Dark mode**: Built-in, matches Tailwind `dark:` classes

### Component Architecture

```typescript
// src/features/lifecycle-document/LifecycleDocument.tsx

'use client';

import { Streamdown } from 'streamdown';
import { code } from '@streamdown/code';
import { mermaid } from '@streamdown/mermaid';

interface LifecycleDocumentProps {
  restaurantId: string;
}

export function LifecycleDocument({ restaurantId }: LifecycleDocumentProps) {
  const { data: lifecycleData, isLoading } = useQuery({
    queryKey: ['lifecycle', restaurantId],
    queryFn: () => fetch(`/api/lifecycle/restaurants/${restaurantId}`).then(r => r.json()),
  });

  const { mutate: sendEvent } = useMutation({
    mutationFn: (event: RestaurantLifecycleEvent) =>
      fetch(`/api/lifecycle/restaurants/${restaurantId}/events`, {
        method: 'POST',
        body: JSON.stringify(event),
      }),
    onSuccess: () => queryClient.invalidateQueries(['lifecycle', restaurantId]),
  });

  if (isLoading) return <Skeleton />;

  return (
    <Streamdown
      plugins={{ code, mermaid }}
      components={{
        a: ({ href, children, ...props }) => {
          if (href?.startsWith('lifecycle://')) {
            return (
              <LifecycleActionButton
                href={href}
                onAction={(event) => sendEvent(event)}
              >
                {children}
              </LifecycleActionButton>
            );
          }
          return <a href={href} {...props}>{children}</a>;
        },
      }}
    >
      {lifecycleData.document}
    </Streamdown>
  );
}
```

### Action Links

The document contains markdown links with a `lifecycle://` protocol prefix. Streamdown's custom component override intercepts these and renders them as buttons that trigger FSM events:

```markdown
[Start Treasury Setup](lifecycle://treasury/configure)
[Skip POS for now](lifecycle://pos/skip)
[Advance to Operating](lifecycle://system/open-restaurant)
```

The `LifecycleActionButton` component:
- Parses the protocol to determine which plugin and action
- Renders as a styled button (using shadcn/ui `Button`)
- Shows confirmation dialog for high-risk actions
- Calls the lifecycle events API on click
- Shows loading state during event processing

### Streaming Agent Insights

When an agent generates a new insight (e.g., after a state transition), the insight streams into the document in real-time. This uses the same Streamdown streaming infrastructure that powers AI chat:

```typescript
// Server-side: agent generates streaming insight
async function* generateAgentInsight(plugin: LifecyclePlugin, ctx: PluginContext) {
  const agent = mastra.getAgent(plugin.agent.id);
  const stream = agent.stream(`
    Analyze the current state of ${plugin.name} for restaurant ${ctx.restaurantId}.
    Current status: ${ctx.pluginState.status}.
    Provide a brief insight and any recommendations.
  `);

  for await (const chunk of stream) {
    yield chunk;
  }
}
```

The client receives this as a streamed update to the relevant section, with Streamdown's caret indicator showing the insight is being generated.

### Compact Mode: Mini Document

For the restaurant overview page and onboarding sidebar, a compact version renders just the phase progress and a summary:

```markdown
**Buildout** -- 3/5 plugins ready | ⏳ Token deploying | [View Full Lifecycle →](/lifecycle)
```

This is a single-line Streamdown render that provides at-a-glance status.

---

## 9. Restaurant Context: One Lifecycle Per Entity

### The Lifecycle IS the Restaurant's Context

Each restaurant has exactly one lifecycle context. This context is:

1. **Unique**: Different restaurants have different plugins, different states, different agents working on them
2. **Persistent**: Survives server restarts, session changes, months of inactivity
3. **Complete**: Contains the full history of every event, every agent action, every state transition
4. **Portable**: Can be serialized as markdown, exported as PDF, shared as a URL

The lifecycle context becomes the **source of truth** about a restaurant's operational state. Instead of checking multiple tables and APIs, you read the lifecycle document.

### Context Shape in DB

```
restaurants table:
  └─ lifecycle_phase: 'BUILDOUT'
  └─ lifecycle_state: { ... XState snapshot ... }

restaurant_plugins table:
  └─ (restaurant_id, 'finance', 'active', { config... })
  └─ (restaurant_id, 'token', 'deploying', { config... })
  └─ (restaurant_id, 'compliance', 'active', { config... })
  └─ (restaurant_id, 'chef', 'active', { config... })
  └─ (restaurant_id, 'treasury', 'pending', { config... })

lifecycle_events table:
  └─ (restaurant_id, 'PLUGIN_READY', { pluginId: 'finance' }, 'user', ...)
  └─ (restaurant_id, 'TOKEN_DEPLOY_STARTED', { tx: '0x...' }, 'agent:token', ...)
  └─ ...
```

### Lifecycle as Agent Memory

When the CopilotKit sidebar is open on a restaurant page, the lifecycle document serves as **agent memory**. The agent sees:

- What phase the restaurant is in
- What plugins are active and their states
- What happened recently (event history)
- What other agents have said (their insights in the document)

This means an investor asking "How is Sunset Grill doing?" gets an answer grounded in the lifecycle document, not hallucinated from training data.

---

## 10. Dynamic Onboarding

Unchanged from v1.0: the onboarding wizard collects steps from enabled plugins, sorts by order (0-99), renders each step's component. The mini lifecycle document strip at the bottom shows progress.

### Step Ordering Convention

| Range | Category | Example Steps |
|---|---|---|
| 0-9 | Entity basics | Name, location, legal entity, SPV |
| 10-19 | Compliance | KYC/AML config, accreditation rules |
| 20-29 | Token | RMOT symbol, supply, transfer restrictions |
| 30-39 | Finance | Chart of accounts, fiscal year, budget |
| 40-49 | Treasury | Gnosis Safe, operator wallet |
| 50-59 | Chef | Chef profile, vesting schedule |
| 60-69 | POS | POS provider, API keys |
| 70-79 | Token Sale | Price, dates, whitelist |
| 80-89 | Review | Cross-plugin summary |
| 90-99 | Verification | Post-deploy checks |

---

## 11. Database Design

### New Tables (Drizzle ORM)

```typescript
// src/db/schema.ts additions

export const restaurantPlugins = pgTable('restaurant_plugins', {
  id: uuid('id').primaryKey().defaultRandom(),
  restaurantId: uuid('restaurant_id').notNull().references(() => restaurants.id),
  pluginId: varchar('plugin_id', { length: 50 }).notNull(),
  status: varchar('status', { length: 20 }).notNull().default('pending'),
  config: jsonb('config').default({}),
  provisionedAt: timestamp('provisioned_at'),
  error: text('error'),
  createdAt: timestamp('created_at').notNull().defaultNow(),
  updatedAt: timestamp('updated_at').notNull().defaultNow(),
}, (table) => ({
  uniquePlugin: unique().on(table.restaurantId, table.pluginId),
}));

export const lifecycleSnapshots = pgTable('lifecycle_snapshots', {
  id: uuid('id').primaryKey().defaultRandom(),
  entityType: varchar('entity_type', { length: 30 }).notNull(),
  entityId: uuid('entity_id').notNull(),
  machineState: jsonb('machine_state').notNull(),
  version: integer('version').notNull().default(1),
  createdAt: timestamp('created_at').notNull().defaultNow(),
}, (table) => ({
  uniqueEntity: unique().on(table.entityType, table.entityId),
}));

export const lifecycleEvents = pgTable('lifecycle_events', {
  id: uuid('id').primaryKey().defaultRandom(),
  entityType: varchar('entity_type', { length: 30 }).notNull(),
  entityId: uuid('entity_id').notNull(),
  eventType: varchar('event_type', { length: 50 }).notNull(),
  eventData: jsonb('event_data').notNull().default({}),
  fromPhase: varchar('from_phase', { length: 30 }),
  toPhase: varchar('to_phase', { length: 30 }),
  pluginId: varchar('plugin_id', { length: 50 }),
  triggeredBy: varchar('triggered_by', { length: 50 }).notNull(),
  userId: uuid('user_id'),
  createdAt: timestamp('created_at').notNull().defaultNow(),
});
```

### Changes to Existing Tables

```typescript
// Add to restaurants table
lifecyclePhase: varchar('lifecycle_phase', { length: 30 }).default('DRAFT'),
lifecycleState: jsonb('lifecycle_state').default({}),
```

---

## 12. API Design

### Lifecycle Routes

Elysia plugin at `src/server/plugins/lifecycle.routes.ts`:

```
GET    /api/lifecycle/restaurants/:id
       → lifecycle state + composed document (markdown string)

POST   /api/lifecycle/restaurants/:id/events
       → send FSM event, returns updated document

GET    /api/lifecycle/restaurants/:id/events
       → event history (paginated audit log)

POST   /api/lifecycle/restaurants/:id/plugins
       → enable a plugin { pluginId, config? }

DELETE /api/lifecycle/restaurants/:id/plugins/:pluginId
       → disable optional plugin

PATCH  /api/lifecycle/restaurants/:id/plugins/:pluginId
       → update plugin config

GET    /api/lifecycle/plugins
       → list all available plugins with metadata

GET    /api/lifecycle/restaurants/:id/agent-stream/:pluginId
       → SSE stream of agent insight for a specific plugin section
```

The key endpoint is `GET /api/lifecycle/restaurants/:id` which returns:

```json
{
  "restaurant": { "id": "...", "name": "Sunset Grill", ... },
  "phase": "BUILDOUT",
  "pluginStates": { "finance": { "status": "active", ... }, ... },
  "document": "# Sunset Grill -- Restaurant Lifecycle\n\n...",
  "actions": [
    { "label": "Start Treasury Setup", "event": { "type": "PLUGIN_CONFIGURED", "pluginId": "treasury" } },
    ...
  ]
}
```

The `document` field is the full composed markdown string, ready for Streamdown rendering.

---

## 13. File Structure

```
src/
  lib/
    lifecycle/
      types.ts                    # All interfaces: LifecyclePlugin, Phase, Event, Context, Section
      registry.ts                 # PluginRegistry: register, resolve, composeDocument
      restaurant-machine.ts       # XState v5 restaurant lifecycle FSM
      orchestrator.ts             # Event bus, hook execution, agent event routing
      document-composer.ts        # Composes full markdown from plugin sections
      hooks.ts                    # React hooks: useLifecycle, usePluginRegistry, useLifecycleDocument

  plugins/
    _registry.ts                  # Imports and registers all plugins
    finance/
      index.ts                    # FinancePlugin (implements LifecyclePlugin)
      provision.ts                # Provision logic (from src/lib/finance/provision.ts)
      routes.ts                   # Finance API routes (from src/server/plugins/finance.routes.ts)
      section.ts                  # renderSection() -- generates markdown for finance section
      steps/
        FinanceSetupStep.tsx      # Onboarding step
    token/
      index.ts                    # TokenPlugin
      section.ts                  # Token section renderer
      steps/
        TokenConfigStep.tsx
        TokenDeployStep.tsx
    compliance/
      index.ts
      section.ts
      steps/
        ComplianceSetupStep.tsx
    chef/
      index.ts
      section.ts
      steps/
        ChefOnboardStep.tsx
    treasury/
      index.ts
      section.ts
      steps/
        TreasurySafeStep.tsx
    pos/
      index.ts
      section.ts
      steps/
        POSConfigStep.tsx

  features/
    lifecycle-document/
      LifecycleDocument.tsx       # Main component: fetches data, renders Streamdown
      LifecycleActionButton.tsx   # Custom component for lifecycle:// action links
      LifecycleMiniStrip.tsx      # Compact one-line status for overview/onboarding
      AgentInsightStream.tsx      # Handles streaming agent insights into sections

  app/(dashboard)/admin/restaurants/
    [restaurantId]/
      layout.tsx                  # Updated: adds "Lifecycle" tab to nav
      lifecycle/
        page.tsx                  # Full lifecycle document page
      overview/
        page.tsx                  # Updated: includes LifecycleMiniStrip
    onboard/
      page.tsx                    # Dynamic onboarding with mini lifecycle strip

  server/plugins/
    lifecycle.routes.ts           # Lifecycle API endpoints
```

---

## 14. Plugin Development Guide

### Creating a New Plugin

Create one file. Everything else is automatic:

```typescript
// src/plugins/insurance/index.ts

import type { LifecyclePlugin, PluginContext, PluginState, LifecycleSection } from '@/lib/lifecycle/types';

export const insurancePlugin: LifecyclePlugin = {
  id: 'insurance',
  name: 'Insurance & Liability',
  version: '1.0.0',
  description: 'Business insurance, liability coverage tracking',
  icon: 'Shield',

  phases: ['BUILDOUT', 'OPERATING'],
  requiredInPhases: [],
  dependencies: ['finance'],
  prerequisites: [],

  hooks: {
    onProvision: async (ctx) => {
      // Create insurance-related accounts in chart of accounts
      return { success: true };
    },
  },

  agent: {
    systemPrompt: `You are the Insurance Agent for RMINT restaurants. You help admins
      understand their insurance coverage, track policy status, and ensure compliance
      with liability requirements.`,
    tools: [
      {
        name: 'get_insurance_status',
        description: 'Get current insurance policy status',
        parameters: { restaurantId: { type: 'string' } },
        handler: async (params, ctx) => ({ status: 'active', provider: 'Hartford', ... }),
      },
    ],
    canExecute: false,
  },

  document: {
    renderSection: (ctx: PluginContext, state: PluginState): LifecycleSection => ({
      pluginId: 'insurance',
      title: 'Insurance & Liability',
      statusEmoji: state.status === 'active' ? '✅' : '⬜',
      status: state.status,
      body: state.status === 'active'
        ? `Policy active with Hartford. Coverage: $2M general liability.\nNext renewal: December 2026.`
        : `No insurance policy configured yet. Business insurance is recommended before opening.`,
      agentInsight: state.status === 'active'
        ? 'Coverage levels are appropriate for your restaurant size. No action needed.'
        : 'I recommend Hartford or Travelers for restaurant general liability. Typical cost: $2,000-$4,000/year.',
      actions: state.status !== 'active'
        ? [{ label: 'Configure Insurance', event: { type: 'PLUGIN_CONFIGURED', pluginId: 'insurance' }, variant: 'secondary' }]
        : [],
    }),
  },

  onboardingSteps: [{
    id: 'insurance-setup',
    pluginId: 'insurance',
    title: 'Insurance Configuration',
    description: 'Set up business insurance',
    component: 'InsuranceSetupStep',
    order: 45,
    required: false,
  }],
};
```

Then register:

```typescript
// src/plugins/_registry.ts
import { insurancePlugin } from './insurance';
registry.register(insurancePlugin);
```

The plugin automatically:
- Appears in the dependency graph (mermaid diagram) in the lifecycle document
- Gets its own section in the lifecycle document
- Has its onboarding step included in the dynamic wizard
- Has its agent tools available to the AI copilot
- Gets lifecycle events via the event bus

---

## 15. Implementation Phases

### Phase A: Foundation (Current Sprint)

| # | Task | Files |
|---|---|---|
| A1 | Install `xstate`, `streamdown`, `@streamdown/code`, `@streamdown/mermaid` | `package.json` |
| A2 | Define all types (LifecyclePlugin, Section, Context, Events) | `src/lib/lifecycle/types.ts` |
| A3 | Build PluginRegistry with resolve() and composeDocument() | `src/lib/lifecycle/registry.ts` |
| A4 | Build XState v5 restaurant machine | `src/lib/lifecycle/restaurant-machine.ts` |
| A5 | Build document composer | `src/lib/lifecycle/document-composer.ts` |
| A6 | Add DB tables (restaurant_plugins, lifecycle_snapshots, lifecycle_events) | `src/db/schema.ts` |
| A7 | Refactor finance module into FinancePlugin | `src/plugins/finance/index.ts` |
| A8 | Build LifecycleDocument component (Streamdown) | `src/features/lifecycle-document/LifecycleDocument.tsx` |
| A9 | Build LifecycleActionButton (lifecycle:// links) | `src/features/lifecycle-document/LifecycleActionButton.tsx` |
| A10 | Build lifecycle API routes | `src/server/plugins/lifecycle.routes.ts` |
| A11 | Add "Lifecycle" tab to restaurant hub layout | `src/app/.../[restaurantId]/layout.tsx` |
| A12 | Build dynamic onboarding page | `src/app/.../onboard/page.tsx` |
| A13 | React hooks: useLifecycle, usePluginRegistry | `src/lib/lifecycle/hooks.ts` |

**Deliverable**: Restaurant lifecycle page renders a Streamdown document with phase progress (mermaid), finance plugin section, action links, and event history. Onboarding wizard dynamically assembles steps from plugins.

### Phase B: Core Plugins (Weeks 5-8)

| # | Task |
|---|---|
| B1 | TokenPlugin with deployment tracking |
| B2 | CompliancePlugin with KYC/whitelist config |
| B3 | TreasuryPlugin with Safe setup |
| B4 | ChefPlugin with profile and vesting |
| B5 | Agent insight streaming (SSE to Streamdown) |
| B6 | LifecycleMiniStrip for overview page |
| B7 | Plugin enable/disable from document actions |

**Deliverable**: Full lifecycle document with 5+ plugin sections. Agents stream insights. Actions trigger real state transitions.

### Phase C: Agent Execution (Weeks 9-12)

| # | Task |
|---|---|
| C1 | Connect plugin agents to Mastra |
| C2 | Agent canExecute: auto-advance where safe |
| C3 | Agent monitoring for OPERATING restaurants |
| C4 | Lifecycle document as CopilotKit readable context |
| C5 | Chat-to-lifecycle: "advance to operating" from sidebar |

**Deliverable**: Agents actively participate in lifecycle management. The lifecycle document is the shared context between agents and admins.

### Phase D: Scale & Polish (Weeks 13-16)

| # | Task |
|---|---|
| D1 | Lifecycle document export (PDF, markdown) |
| D2 | Lifecycle templates (save/load plugin combinations) |
| D3 | Multi-entity lifecycle (extend to investor, chef profiles) |
| D4 | Document versioning (snapshot at each phase transition) |
| D5 | Plugin versioning and migration |

---

## 16. Appendix: Why Not a Visual Canvas

We initially designed Layer 4 as a React Flow canvas (v1.0 of this document). We moved to Streamdown for these reasons:

| Concern | React Flow Canvas | Streamdown Document |
|---|---|---|
| **Complexity** | ~15 new files (custom nodes, edges, layout, panels) | ~4 new files (document component, action button, composer, mini strip) |
| **Information density** | Status dots and tooltips | Full prose with agent commentary |
| **Dependency visualization** | Custom dagre layout code | Mermaid diagram (10 lines, auto-rendered by Streamdown) |
| **Agent integration** | Separate agent nodes, dashed edges | Inline agent insights in each section |
| **Interactivity** | Click handlers on custom nodes | Custom link component (lifecycle:// protocol) |
| **Mobile** | Canvas rendering issues, pinch/zoom conflicts | Markdown renders perfectly on any screen |
| **Accessibility** | Canvas is opaque to screen readers | Markdown is fully accessible |
| **Export** | Screenshot or custom PDF generation | Copy markdown, render as PDF natively |
| **Search** | Cannot search within canvas | CMD+F works on the entire document |
| **Streaming** | No native streaming support | Built for streaming (carets, animations) |
| **Bundle size** | @xyflow/react + dagre (~150KB) | streamdown + @streamdown/mermaid (~50KB) |
| **Maintenance** | Custom node types must be maintained | Plugins write markdown strings |

The visual flow is NOT lost -- mermaid diagrams embedded in the document provide the same graph visualization with pan, zoom, fullscreen, and SVG export via Streamdown's built-in mermaid controls.

---

## 17. Appendix: Research & Prior Art

| Source | What We Took |
|---|---|
| **Streamdown** (streamdown.ai) | Streaming markdown renderer with mermaid, GFM tables, custom components, security |
| **ViviDoc** (arxiv 2603.01912) | Document as the interface for human-agent collaboration |
| **agent-doc** (GitHub) | Documents as persistent, curated artifacts for AI agent interactions |
| **XState v5** | Deterministic FSM with persistence, actor model, TypeScript safety |
| **Temporal.io Entity Workflow** | Long-running entity pattern, event-sourced state, Continue-As-New |
| **LangGraph** | Hybrid deterministic + AI orchestration, state-as-shared-memory |
| **Mia-Platform AI Agent Lifecycle** | End-to-end agent lifecycle management with governance |
| **n8n** | Plugin architecture pattern (adapted: plugins contribute document sections, not visual nodes) |
| **OnboardJS** | Dynamic step assembly from plugins (integrated into our FSM) |
| **Securitize MCP** | Agent tools for blockchain data access (our plugins expose tools to agents) |
| **Eliza / ai16z** | Plugin-based agent tools, modular architecture |
