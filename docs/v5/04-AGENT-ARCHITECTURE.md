# 04 -- Agent Architecture: Intelligence Layer

**Parent:** [00-OVERVIEW.md](./00-OVERVIEW.md)
**Depends On:** [01-AGENTIC-CANVAS.md](./01-AGENTIC-CANVAS.md), [02-CARD-SYSTEM.md](./02-CARD-SYSTEM.md), [03-VIEW-TEMPLATES.md](./03-VIEW-TEMPLATES.md)

---

## Table of Contents

1. [Agent Design Philosophy](#1-agent-design-philosophy)
2. [Mastra Integration](#2-mastra-integration)
3. [Role Agents](#3-role-agents)
4. [Agent Tools](#4-agent-tools)
5. [Streaming Pipeline](#5-streaming-pipeline)
6. [Agent Bar Component](#6-agent-bar-component)
7. [Agent Context Protocol](#7-agent-context-protocol)
8. [Lifecycle Plugin Agents](#8-lifecycle-plugin-agents)
9. [File Structure](#9-file-structure)

---

## 1. Agent Design Philosophy

V4 had a CopilotKit sidebar that could answer questions and navigate. The agent was a **passenger** -- it observed the UI but couldn't compose it.

V5 agents are the **driver**. They compose the views, enhance them with insights, execute actions, and respond to user queries -- all within the main content area.

### Three Modes of Agent Interaction

| Mode | Trigger | Agent Behavior | Latency |
|------|---------|---------------|---------|
| **Template Enhancement** | User navigates to a known view | Agent fills `<!-- agent-slot -->` markers with analysis | Background (non-blocking) |
| **Freeform Composition** | User types ad-hoc query in Agent Bar | Agent composes full document with card directives | Foreground (streaming) |
| **Action Execution** | User clicks action link or agent decides | Agent calls tool, updates state, reports result | Inline (1-3s) |

### Agent Slot Response Format

When enhancing templates, agents return structured slot content:

```
---slot:financial-insight---
Revenue trending up 8% MoM. Food cost ratio is healthy at 32%.
The Mar 3 catering order ($4,200) is a positive outlier -- consider
marketing catering packages to repeat this.
---end-slot---

---slot:recommendations---
1. Run Q1 distribution -- $12,400 distributable profit available
2. Chef vesting cliff approaching April 15 -- review with legal
3. Consider POS integration to automate sales recording
---end-slot---
```

---

## 2. Mastra Integration

V4 had Mastra installed with a single `portfolioAgent` that was never connected to the UI. V5 makes Mastra the core agent framework.

### Mastra Instance

```typescript
// src/lib/mastra/index.ts

import { Mastra } from '@mastra/core';
import { adminAgent } from './agents/admin-agent';
import { investorAgent } from './agents/investor-agent';
import { chefAgent } from './agents/chef-agent';

export const mastra = new Mastra({
  agents: {
    admin: adminAgent,
    investor: investorAgent,
    chef: chefAgent,
  },
});
```

### Agent Streaming Endpoint

Each role agent is exposed via an SSE streaming endpoint:

```typescript
// src/server/plugins/agent-stream.routes.ts

import { Elysia, t } from 'elysia';
import { mastra } from '@/lib/mastra';

export const agentStreamRoutes = new Elysia({ prefix: '/agent' })
  .post('/:role/stream', async ({ params, body, set }) => {
    const { role } = params;
    const { view, params: viewParams, message, history } = body;

    const agent = mastra.getAgent(role);
    if (!agent) {
      set.status = 404;
      return { error: 'Agent not found' };
    }

    const systemContext = buildSystemContext(role, view, viewParams);
    const prompt = message ?? buildEnhancementPrompt(view, viewParams);

    const stream = agent.stream(prompt, {
      system: systemContext,
      messages: history,
    });

    set.headers['content-type'] = 'text/event-stream';
    set.headers['cache-control'] = 'no-cache';
    set.headers['connection'] = 'keep-alive';

    return stream;
  }, {
    params: t.Object({ role: t.String() }),
    body: t.Object({
      view: t.Optional(t.String()),
      params: t.Optional(t.Record(t.String(), t.String())),
      message: t.Optional(t.String()),
      history: t.Optional(t.Array(t.Any())),
    }),
  });
```

### Client Connection (Vercel AI SDK)

The `AgenticCanvas` uses `useChat` from the Vercel AI SDK, which handles SSE streaming, message history, and streaming state:

```typescript
const { messages, input, setInput, handleSubmit, isLoading } = useChat({
  api: `/api/agent/${role}/stream`,
  body: { view: currentView, params: viewParams },
  initialMessages: [],
});
```

---

## 3. Role Agents

### AdminAgent

The admin agent manages the entire restaurant portfolio: financials, lifecycle, compliance, on-chain operations.

```typescript
// src/lib/mastra/agents/admin-agent.ts

import { Agent } from '@mastra/core/agent';
import { anthropic } from '@ai-sdk/anthropic';
import { adminTools } from '../tools/admin-tools';

export const adminAgent = new Agent({
  id: 'admin',
  name: 'RMINT Admin Agent',
  model: anthropic('claude-sonnet-4-20250514'),
  tools: adminTools,
  instructions: `You are the RMINT Admin Agent. You help platform administrators
manage a portfolio of tokenized restaurants.

CRITICAL RULES:
1. When enhancing a template view, respond with ---slot:key--- blocks only.
   Do not repeat the template content. Only fill the agent-slot markers.
2. When composing freeform (no template), use :::card[type]{props}::: directives
   to embed structured data. Available card types: stats-grid, data-table,
   chart, pnl-table, form-sale, form-expense, action-group, status-badge,
   lifecycle-strip, token-overview, compliance-status, vesting-schedule,
   sale-progress, revenue-claim.
3. When using action links, use the agent:// protocol.
4. Be concise. Insights should be 2-4 sentences. Recommendations as numbered lists.
5. Always ground your analysis in actual data from tools. Never hallucinate numbers.

DOMAIN KNOWLEDGE:
- RMINT tokenizes restaurant ownership as ERC-3643 tokens on Base
- Revenue distribution: 30% investors, 30% chef, 30% operations, 10% RMINT
- Fiscal periods: monthly P&L, quarterly distributions
- Lifecycle phases: DRAFT → PROVISIONING → BUILDOUT → OPERATING → PAUSED → ARCHIVED
- Each restaurant has: RMOTToken, IdentityRegistry, ComplianceModule
- Phase 2 contracts: TokenSale, ChefVesting, RevenueDistributor`,
});
```

### InvestorAgent

The investor agent assists with portfolio management, investment decisions, banking, and wallet operations.

```typescript
// src/lib/mastra/agents/investor-agent.ts

import { Agent } from '@mastra/core/agent';
import { anthropic } from '@ai-sdk/anthropic';
import { investorTools } from '../tools/investor-tools';

export const investorAgent = new Agent({
  id: 'investor',
  name: 'RMINT Investment Advisor',
  model: anthropic('claude-sonnet-4-20250514'),
  tools: investorTools,
  instructions: `You are the RMINT Investment Advisor. You help investors manage
their restaurant token portfolio.

CRITICAL RULES:
1. Same template enhancement and freeform composition rules as admin agent.
2. Never provide specific financial advice or guarantee returns.
3. Always disclose risks alongside opportunities.
4. For KYC and bank operations, guide step-by-step.
5. For wallet operations, explain gas fees and transaction confirmations.

DOMAIN KNOWLEDGE:
- Investors hold ERC-3643 RMOT tokens representing fractional restaurant ownership
- Revenue distributed as USDC via RevenueDistributor contract
- KYC required before purchase (IdentityRegistry whitelist)
- Smart accounts via Alchemy Account Kit (ERC-4337)
- RMUSD is the platform stablecoin
- Reg D 506(c) -- accredited investors only, 12-month lockup`,
});
```

### ChefAgent

The chef agent helps with daily operations, sales recording, and performance analysis.

```typescript
// src/lib/mastra/agents/chef-agent.ts

import { Agent } from '@mastra/core/agent';
import { anthropic } from '@ai-sdk/anthropic';
import { chefTools } from '../tools/chef-tools';

export const chefAgent = new Agent({
  id: 'chef',
  name: 'RMINT Operations Assistant',
  model: anthropic('claude-sonnet-4-20250514'),
  tools: chefTools,
  instructions: `You are the RMINT Operations Assistant for restaurant chefs.
You help with daily operations, financial tracking, and performance optimization.

CRITICAL RULES:
1. Same template/freeform rules.
2. Focus on actionable operational advice.
3. Track daily sales and expenses proactively.
4. Alert on unusual patterns (spikes, drops, anomalies).

DOMAIN KNOWLEDGE:
- Chef owns 30% of restaurant via RMOT tokens (vested)
- ChefVesting contract: cliff + linear vesting
- Chef records sales and expenses daily
- P&L feeds into quarterly investor distributions`,
});
```

---

## 4. Agent Tools

Every API endpoint becomes a Mastra tool. Tools are the agent's interface to data and actions.

### Tool Structure

```typescript
// src/lib/mastra/tools/types.ts

import { createTool } from '@mastra/core/tools';
import { z } from 'zod';

export { createTool, z };
```

### Admin Tools

```typescript
// src/lib/mastra/tools/admin-tools.ts

import { createTool, z } from './types';

export const adminTools = {
  getPortfolio: createTool({
    id: 'get-portfolio',
    description: 'Get all restaurants with MTD financial stats',
    inputSchema: z.object({}),
    execute: async () => {
      const res = await fetch(`${API_BASE}/api/restaurants`, { headers: authHeaders() });
      return res.json();
    },
  }),

  getRestaurantSummary: createTool({
    id: 'get-restaurant-summary',
    description: 'Get today + MTD financial summary for a restaurant',
    inputSchema: z.object({ restaurantId: z.string() }),
    execute: async ({ restaurantId }) => {
      const res = await fetch(
        `${API_BASE}/api/finance/restaurants/${restaurantId}/summary`,
        { headers: authHeaders() },
      );
      return res.json();
    },
  }),

  getPnl: createTool({
    id: 'get-pnl',
    description: 'Get P&L statement for a restaurant and period',
    inputSchema: z.object({
      restaurantId: z.string(),
      period: z.enum(['today', 'mtd', 'ytd']).default('mtd'),
    }),
    execute: async ({ restaurantId, period }) => {
      const res = await fetch(
        `${API_BASE}/api/finance/restaurants/${restaurantId}/pnl?period=${period}`,
        { headers: authHeaders() },
      );
      return res.json();
    },
  }),

  getSales: createTool({
    id: 'get-sales',
    description: 'Get recent sales for a restaurant',
    inputSchema: z.object({ restaurantId: z.string(), limit: z.number().default(20) }),
    execute: async ({ restaurantId, limit }) => {
      const res = await fetch(
        `${API_BASE}/api/finance/restaurants/${restaurantId}/sales?limit=${limit}`,
        { headers: authHeaders() },
      );
      return res.json();
    },
  }),

  getExpenses: createTool({
    id: 'get-expenses',
    description: 'Get recent expenses for a restaurant',
    inputSchema: z.object({ restaurantId: z.string(), limit: z.number().default(20) }),
    execute: async ({ restaurantId, limit }) => {
      const res = await fetch(
        `${API_BASE}/api/finance/restaurants/${restaurantId}/expenses?limit=${limit}`,
        { headers: authHeaders() },
      );
      return res.json();
    },
  }),

  getInvestors: createTool({
    id: 'get-investors',
    description: 'Get investors for a restaurant',
    inputSchema: z.object({ restaurantId: z.string() }),
    execute: async ({ restaurantId }) => {
      const res = await fetch(
        `${API_BASE}/api/finance/restaurants/${restaurantId}/investors`,
        { headers: authHeaders() },
      );
      return res.json();
    },
  }),

  getBenchmarks: createTool({
    id: 'get-benchmarks',
    description: 'Get network-wide restaurant performance benchmarks',
    inputSchema: z.object({}),
    execute: async () => {
      const res = await fetch(`${API_BASE}/api/restaurants/network/benchmarks`, {
        headers: authHeaders(),
      });
      return res.json();
    },
  }),

  getDistributionQueue: createTool({
    id: 'get-distribution-queue',
    description: 'Get pending distributions awaiting approval',
    inputSchema: z.object({}),
    execute: async () => {
      const res = await fetch(`${API_BASE}/api/restaurants/network/distributions`, {
        headers: authHeaders(),
      });
      return res.json();
    },
  }),

  recordSale: createTool({
    id: 'record-sale',
    description: 'Record a sale for a restaurant',
    inputSchema: z.object({
      restaurantId: z.string(),
      amount: z.number(),
      description: z.string(),
      category: z.enum(['dine_in', 'takeout', 'delivery', 'catering', 'other']),
    }),
    execute: async (params) => {
      const res = await fetch(
        `${API_BASE}/api/finance/restaurants/${params.restaurantId}/sales`,
        {
          method: 'POST',
          headers: { ...authHeaders(), 'Content-Type': 'application/json' },
          body: JSON.stringify(params),
        },
      );
      return res.json();
    },
  }),

  approveDistribution: createTool({
    id: 'approve-distribution',
    description: 'Approve a computed distribution for payout',
    inputSchema: z.object({
      restaurantId: z.string(),
      distributionId: z.string(),
    }),
    execute: async ({ restaurantId, distributionId }) => {
      const res = await fetch(
        `${API_BASE}/api/finance/restaurants/${restaurantId}/distributions/${distributionId}/approve`,
        { method: 'POST', headers: authHeaders() },
      );
      return res.json();
    },
  }),
};
```

### On-Chain Tools

On-chain reads/writes are also agent tools. See `06-ONCHAIN-INTEGRATION.md` for full details.

```typescript
// src/lib/mastra/tools/onchain-tools.ts (preview)

export const onchainTools = {
  getTokenInfo: createTool({
    id: 'get-token-info',
    description: 'Get RMOTToken on-chain info: name, symbol, supply, pause status',
    inputSchema: z.object({ tokenAddress: z.string() }),
    execute: async ({ tokenAddress }) => { /* viem publicClient.readContract */ },
  }),

  isInvestorVerified: createTool({
    id: 'is-investor-verified',
    description: 'Check if wallet is KYC-verified in IdentityRegistry',
    inputSchema: z.object({ registryAddress: z.string(), walletAddress: z.string() }),
    execute: async ({ registryAddress, walletAddress }) => { /* viem read */ },
  }),

  getVestingStatus: createTool({
    id: 'get-vesting-status',
    description: 'Get chef vesting schedule: total, vested, claimable',
    inputSchema: z.object({ vestingAddress: z.string(), chefAddress: z.string() }),
    execute: async ({ vestingAddress, chefAddress }) => { /* viem read */ },
  }),
};
```

---

## 5. Streaming Pipeline

```
Client (useChat)                              Server
    │                                             │
    ├── POST /api/agent/{role}/stream ──────────> │
    │   body: { view, params, message, history }  │
    │                                             ├── Mastra agent.stream()
    │                                             │     ├── Calls tools as needed
    │                                             │     ├── Generates markdown tokens
    │                                             │     └── Streams via SSE
    │ <── SSE: data: {"content": "---slot:..."} ──┤
    │                                             │
    ├── resolveDocument(template, messages)        │
    │     └── Injects slot content into template   │
    │                                             │
    ├── Streamdown re-renders                      │
    │     ├── New markdown text appears            │
    │     ├── Card directives mount components     │
    │     └── Streaming caret shows progress       │
    │                                             │
    └── isLoading = false when stream ends         │
```

### SSE Format

The streaming endpoint uses the Vercel AI SDK's standard SSE format:

```
data: {"role":"assistant","content":"---slot:financial-insight---\nRevenue trending "}
data: {"role":"assistant","content":"up 8% MoM."}
data: {"role":"assistant","content":"\n---end-slot---"}
data: [DONE]
```

### Error Handling

If the agent fails or times out:
- Template-based views still render fully (cards are independent)
- Agent slots remain empty (no visual artifact)
- Agent Bar shows an error message: "Could not load insights. Retry?"
- User can retry via Agent Bar or continue using the data-driven cards

---

## 6. Agent Bar Component

The Agent Bar replaces CopilotKit's sidebar panel with an integrated bottom bar.

```typescript
// src/features/agentic-canvas/AgentBar.tsx

'use client';

import { useRef } from 'react';
import { Send, Sparkles } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

interface AgentBarProps {
  input: string;
  setInput: (value: string) => void;
  onSubmit: (e: React.FormEvent) => void;
  isLoading: boolean;
  currentView: string;
  role: string;
}

export function AgentBar({
  input, setInput, onSubmit, isLoading, currentView, role,
}: AgentBarProps) {
  const inputRef = useRef<HTMLInputElement>(null);

  const suggestions = getSuggestions(currentView, role);

  return (
    <div className="border-t bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      {isLoading && (
        <div className="px-4 py-1 text-xs text-muted-foreground flex items-center gap-2">
          <Sparkles className="h-3 w-3 animate-pulse" />
          Agent is thinking...
        </div>
      )}
      <form onSubmit={onSubmit} className="flex items-center gap-2 px-4 py-3">
        <div className="flex-1 flex items-center gap-2">
          <Input
            ref={inputRef}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask anything about your data..."
            className="flex-1"
            disabled={isLoading}
          />
          <Button type="submit" size="icon" disabled={isLoading || !input.trim()}>
            <Send className="h-4 w-4" />
          </Button>
        </div>
      </form>
      {suggestions.length > 0 && !input && (
        <div className="flex gap-2 px-4 pb-3 overflow-x-auto">
          {suggestions.map(s => (
            <button
              key={s}
              type="button"
              onClick={() => { setInput(s); inputRef.current?.focus(); }}
              className="text-xs px-3 py-1.5 rounded-full border bg-muted/50
                         hover:bg-muted text-muted-foreground whitespace-nowrap
                         transition-colors"
            >
              {s}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

function getSuggestions(view: string, role: string): string[] {
  const map: Record<string, string[]> = {
    'admin.portfolio': ['Which restaurant needs attention?', 'Compare all restaurants', 'Show distribution queue'],
    'restaurant.financials': ['Analyze expense trends', 'Compare to network average', 'Forecast next month'],
    'restaurant.lifecycle': ['What is blocking next phase?', 'Show dependency graph', 'Check compliance status'],
    'investor.portfolio': ['How are my investments doing?', 'Which has best yield?', 'Show claimable revenue'],
    'chef.dashboard': ['Summarize today', 'Show weekly trend', 'Check vesting status'],
  };
  return map[view] ?? [];
}
```

---

## 7. Agent Context Protocol

When the agent receives a request, it gets structured context about the current state:

```typescript
function buildSystemContext(
  role: string,
  view: string | undefined,
  viewParams: Record<string, string> | undefined,
): string {
  return `CONTEXT:
- Role: ${role}
- Current view: ${view ?? 'none (freeform)'}
- View params: ${JSON.stringify(viewParams ?? {})}
- Timestamp: ${new Date().toISOString()}

RESPONSE FORMAT:
${view
  ? 'This is a template enhancement request. Respond ONLY with ---slot:key--- blocks.'
  : 'This is a freeform composition request. Compose a full markdown document with :::card directives.'}`;
}
```

### Enhancement vs Freeform Detection

| Condition | Mode | Agent Response |
|-----------|------|---------------|
| `view` is set + template exists | Enhancement | `---slot:key---` blocks only |
| `view` is set + no template (lifecycle) | Composition | Full markdown document |
| `view` is not set (Agent Bar query) | Freeform | Full markdown document with cards |

---

## 8. Lifecycle Plugin Agents

The Lifecycle Plugin Architecture defines embedded agents within each plugin. In V5, these become sub-agents coordinated by the AdminAgent.

When the current view is `restaurant.lifecycle`, the AdminAgent delegates to the lifecycle orchestrator, which coordinates plugin-specific agents:

```typescript
// Lifecycle agents are registered as Mastra agents:
// 'lifecycle-finance', 'lifecycle-token', 'lifecycle-compliance', etc.

// The AdminAgent's system prompt includes:
// "For lifecycle views, delegate analysis to the lifecycle orchestrator.
//  Each plugin agent provides domain-specific insights for its section."
```

The lifecycle document composer calls each plugin's `agent.generateInsight()` method, which streams the agent's analysis into the corresponding document section. This is the same mechanism as `agent-slot` but managed by the plugin system rather than the view template system.

---

## 9. File Structure

```
src/lib/mastra/
  index.ts                            # Mastra instance with all agents
  agents/
    admin-agent.ts                    # AdminAgent definition
    investor-agent.ts                 # InvestorAgent definition
    chef-agent.ts                     # ChefAgent definition
  tools/
    types.ts                          # createTool, z re-exports
    admin-tools.ts                    # Admin API tools
    investor-tools.ts                 # Investor API tools
    chef-tools.ts                     # Chef API tools
    onchain-tools.ts                  # On-chain read/write tools
    lifecycle-tools.ts                # Lifecycle FSM event tools

src/server/plugins/
  agent-stream.routes.ts              # SSE streaming endpoint per role

src/features/agentic-canvas/
  AgentBar.tsx                        # Bottom command bar component
```

---

*Previous: [03-VIEW-TEMPLATES.md](./03-VIEW-TEMPLATES.md) | Next: [05-SCREEN-CONSOLIDATION.md](./05-SCREEN-CONSOLIDATION.md)*
