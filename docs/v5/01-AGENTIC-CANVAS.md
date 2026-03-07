# 01 -- Agentic Canvas: The Rendering Surface

**Parent:** [00-OVERVIEW.md](./00-OVERVIEW.md)

---

## Table of Contents

1. [What is the Agentic Canvas](#1-what-is-the-agentic-canvas)
2. [Streamdown Configuration](#2-streamdown-configuration)
3. [Canvas Component Architecture](#3-canvas-component-architecture)
4. [Action Link Protocol](#4-action-link-protocol)
5. [Rendering Pipeline](#5-rendering-pipeline)
6. [View State Management](#6-view-state-management)
7. [Route Structure](#7-route-structure)
8. [Layout Architecture](#8-layout-architecture)
9. [File Structure](#9-file-structure)

---

## 1. What is the Agentic Canvas

The Agentic Canvas is a full-screen Streamdown rendering area where agent-composed documents appear. It is the **only** content area in the app (outside hard screens). Everything the user sees -- data tables, charts, forms, agent commentary, mermaid diagrams -- renders inside this canvas.

```
+---+--------------------------------------------------+
| S |                                                  |
| I |           AGENTIC CANVAS                         |
| D |                                                  |
| E |  [Streamed markdown + Cards + Mermaid + Insights]|
| B |                                                  |
| A |                                                  |
| R |                                                  |
|   +--------------------------------------------------+
|   | Agent Bar: > Ask anything...   [Send]            |
+---+--------------------------------------------------+
```

There are exactly **three** canvas page.tsx files in the entire app:

- `/admin/[[...view]]/page.tsx`
- `/investor/[[...view]]/page.tsx`
- `/chef/[[...view]]/page.tsx`

Each renders the same `AgenticCanvas` component, configured with the appropriate role agent.

---

## 2. Streamdown Configuration

### Installation

```bash
bun add streamdown @streamdown/code @streamdown/mermaid
```

### Plugin Setup

```typescript
// src/features/agentic-canvas/streamdown-config.ts

import { code } from '@streamdown/code';
import { mermaid } from '@streamdown/mermaid';
import { cardPlugin } from './streamdown-card-plugin';

export const streamdownPlugins = {
  code,
  mermaid,
  card: cardPlugin,
};
```

### Custom Card Directive Plugin

Streamdown supports custom markdown directives. We register a plugin that intercepts `:::card[type]{props}:::` blocks and renders the corresponding React component from the CardRegistry:

```typescript
// src/features/agentic-canvas/streamdown-card-plugin.ts

import type { StreamdownPlugin } from 'streamdown';
import { cardRegistry } from './card-registry';

export const cardPlugin: StreamdownPlugin = {
  name: 'card',
  remarkPlugins: [remarkCardDirective],
  components: {
    'card-directive': ({ type, props }: { type: string; props: Record<string, string> }) => {
      const CardComponent = cardRegistry.get(type);
      if (!CardComponent) {
        return <div className="text-destructive text-sm">Unknown card: {type}</div>;
      }
      return <CardComponent {...props} />;
    },
  },
};
```

The `remarkCardDirective` remark plugin parses the `:::card[type]{key="value"}:::` syntax from markdown into an AST node that Streamdown renders via the `card-directive` component override.

### Directive Syntax

```markdown
<!-- Single-line card -->
:::card[stats-grid]{source="finance-summary" restaurantId="abc-123"}:::

<!-- Multi-line card (for complex props) -->
:::card[data-table]{
  source="restaurant-sales"
  restaurantId="abc-123"
  limit="10"
  columns="date,description,amount,category"
}:::

<!-- Agent enhancement slot -->
<!-- agent-slot: insight-key -->
```

Props are always strings in the markdown. Card components parse them into the appropriate types internally (numbers, booleans, JSON arrays).

---

## 3. Canvas Component Architecture

### AgenticCanvas (Main Component)

```typescript
// src/features/agentic-canvas/AgenticCanvas.tsx

'use client';

import { Streamdown } from 'streamdown';
import { useChat } from 'ai/react';
import { streamdownPlugins } from './streamdown-config';
import { AgentBar } from './AgentBar';
import { useViewState } from './use-view-state';
import { viewRegistry } from './view-registry';

interface AgenticCanvasProps {
  role: 'admin' | 'investor' | 'chef';
  viewSegments: string[];  // from [[...view]] catch-all
}

export function AgenticCanvas({ role, viewSegments }: AgenticCanvasProps) {
  const { currentView, viewParams } = useViewState(viewSegments);
  const template = viewRegistry.get(currentView);

  // Agent streaming connection
  const { messages, input, setInput, handleSubmit, isLoading } = useChat({
    api: `/api/agent/${role}/stream`,
    body: { view: currentView, params: viewParams },
  });

  // Resolve the document content:
  // 1. If template exists, start with template (instant render)
  // 2. Agent enhancement streams into agent-slot markers
  // 3. If no template (ad-hoc query), agent composes freeform
  const documentContent = resolveDocument(template, messages, viewParams);

  return (
    <div className="flex flex-col h-full">
      <div className="flex-1 overflow-y-auto px-6 py-6">
        <Streamdown
          plugins={streamdownPlugins}
          components={{
            a: ActionLinkHandler,
          }}
        >
          {documentContent}
        </Streamdown>
      </div>
      <AgentBar
        input={input}
        setInput={setInput}
        onSubmit={handleSubmit}
        isLoading={isLoading}
        currentView={currentView}
        role={role}
      />
    </div>
  );
}
```

### Document Resolution Logic

```typescript
// src/features/agentic-canvas/resolve-document.ts

import type { Message } from 'ai';

export function resolveDocument(
  template: string | null,
  messages: Message[],
  params: Record<string, string>,
): string {
  // No template = ad-hoc query. Use agent's latest response.
  if (!template) {
    const lastAssistant = messages.findLast(m => m.role === 'assistant');
    return lastAssistant?.content ?? '';
  }

  // Interpolate template params: {restaurantId} → actual value
  let doc = template;
  for (const [key, value] of Object.entries(params)) {
    doc = doc.replaceAll(`{${key}}`, value);
  }

  // Inject agent enhancements into <!-- agent-slot: key --> markers
  const lastAssistant = messages.findLast(m => m.role === 'assistant');
  if (lastAssistant?.content) {
    doc = injectAgentSlots(doc, lastAssistant.content);
  }

  return doc;
}

function injectAgentSlots(template: string, agentContent: string): string {
  // Agent returns structured sections like:
  // ---slot:financial-insight---
  // Revenue trending up 8% MoM...
  // ---end-slot---
  const slotPattern = /---slot:(\w[\w-]*)---\n([\s\S]*?)---end-slot---/g;
  let result = template;

  for (const match of agentContent.matchAll(slotPattern)) {
    const [, slotKey, slotContent] = match;
    result = result.replace(
      `<!-- agent-slot: ${slotKey} -->`,
      `> ${slotContent.trim()}`,
    );
  }

  return result;
}
```

---

## 4. Action Link Protocol

Documents contain links with the `agent://` protocol prefix. These are intercepted by Streamdown's custom link component and trigger navigation, mutations, or agent commands.

### Protocol Format

```
agent://{category}/{action}?{params}
```

### Categories

| Category | Purpose | Examples |
|----------|---------|---------|
| `navigate` | Switch to a different view | `agent://navigate/portfolio`, `agent://navigate/restaurant?id=abc&tab=financials` |
| `action` | Trigger a mutation | `agent://action/record-sale?restaurantId=abc`, `agent://action/approve-distribution?id=xyz` |
| `form` | Open an inline form card | `agent://form/record-expense?restaurantId=abc` |
| `lifecycle` | Trigger lifecycle FSM event | `agent://lifecycle/treasury/configure?restaurantId=abc` |
| `export` | Export current view | `agent://export/pdf`, `agent://export/markdown` |
| `agent` | Send command to agent | `agent://agent/compare?a=abc&b=def` |

### ActionLinkHandler Component

```typescript
// src/features/agentic-canvas/ActionLinkHandler.tsx

'use client';

import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';

interface ActionLinkProps {
  href?: string;
  children?: React.ReactNode;
}

export function ActionLinkHandler({ href, children, ...props }: ActionLinkProps) {
  const router = useRouter();

  if (!href?.startsWith('agent://')) {
    return <a href={href} {...props}>{children}</a>;
  }

  const parsed = parseAgentLink(href);

  return (
    <Button
      variant={parsed.variant}
      size="sm"
      onClick={() => handleAgentAction(parsed, router)}
      className="inline-flex mx-1"
    >
      {children}
    </Button>
  );
}

interface ParsedAgentLink {
  category: string;
  action: string;
  params: Record<string, string>;
  variant: 'default' | 'secondary' | 'destructive' | 'outline';
}

function parseAgentLink(href: string): ParsedAgentLink {
  const url = new URL(href);
  const [category, ...actionParts] = url.pathname.split('/').filter(Boolean);
  const action = actionParts.join('/');
  const params = Object.fromEntries(url.searchParams);

  const variant = category === 'action' ? 'default'
    : category === 'navigate' ? 'outline'
    : category === 'lifecycle' ? 'default'
    : 'secondary';

  return { category, action, params, variant };
}
```

---

## 5. Rendering Pipeline

### Sequence: Template-Based View

```
User clicks sidebar "Restaurant Financials"
  │
  ├─ 1. URL changes to /admin/restaurant/abc/financials
  │     (Next.js [[...view]] catches: segments = ["restaurant", "abc", "financials"])
  │
  ├─ 2. useViewState parses segments into:
  │     { currentView: "restaurant.financials", params: { restaurantId: "abc" } }
  │
  ├─ 3. viewRegistry.get("restaurant.financials") returns template markdown
  │
  ├─ 4. resolveDocument interpolates params into template
  │     {restaurantId} → "abc", {currentMonth} → "March 2026"
  │
  ├─ 5. Streamdown renders template INSTANTLY:
  │     - Markdown headings, text, separators render as HTML
  │     - :::card directives mount React components
  │     - Cards show Skeleton loaders while fetching data
  │     - <!-- agent-slot --> markers render as empty (awaiting agent)
  │
  ├─ 6. Cards fire React Query requests IN PARALLEL:
  │     - stats-grid fetches GET /api/finance/restaurants/abc/summary
  │     - pnl-table fetches GET /api/finance/restaurants/abc/pnl
  │     - data-table (sales) fetches GET /api/finance/restaurants/abc/sales
  │     - Cards render data as it arrives (independent of each other)
  │
  ├─ 7. useChat sends context to agent:
  │     POST /api/agent/admin/stream
  │     { view: "restaurant.financials", params: { restaurantId: "abc" } }
  │
  ├─ 8. Agent calls tools, generates slot content:
  │     ---slot:financial-insight---
  │     Revenue trending up 8% MoM. Food costs spiked on Mar 3...
  │     ---end-slot---
  │
  ├─ 9. resolveDocument injects agent content into agent-slot markers
  │     Streamdown re-renders with agent insights (streaming, with caret)
  │
  └─ 10. View complete. User can interact with cards, click action links,
         or type in Agent Bar for further queries.
```

### Sequence: Ad-Hoc Agent Query

```
User types in Agent Bar: "compare Sunset Grill and Marina Bistro revenue"
  │
  ├─ 1. useChat sends message to agent
  │     POST /api/agent/admin/stream
  │     { message: "compare Sunset Grill and Marina Bistro revenue" }
  │
  ├─ 2. Agent receives message, calls tools:
  │     - get_restaurant_summary("sunset-grill-id")
  │     - get_restaurant_summary("marina-bistro-id")
  │     - get_pnl("sunset-grill-id", "mtd")
  │     - get_pnl("marina-bistro-id", "mtd")
  │
  ├─ 3. Agent composes freeform markdown (no template):
  │     # Restaurant Comparison: Sunset Grill vs Marina Bistro
  │     :::card[stats-grid]{...sunset data...}:::
  │     :::card[stats-grid]{...marina data...}:::
  │     :::card[chart]{type="comparison" ids="sg,mb" range="6m"}:::
  │     > Marina Bistro outperforms by 12% on revenue but Sunset Grill
  │     > has better margins at 32% vs 28%...
  │
  ├─ 4. Streamdown renders progressively as tokens stream in
  │     Cards mount as their directives are parsed
  │
  └─ 5. URL does NOT change (ad-hoc queries are ephemeral)
         User can navigate away or refine the query
```

---

## 6. View State Management

### Jotai Atoms

```typescript
// src/lib/agentic/atoms.ts

import { atom } from 'jotai';

export const currentViewAtom = atom<string>('');
export const viewParamsAtom = atom<Record<string, string>>({});
export const viewHistoryAtom = atom<string[]>([]);
export const agentStreamingAtom = atom<boolean>(false);
export const viewCacheAtom = atom<Map<string, string>>(new Map());
```

### useViewState Hook

```typescript
// src/features/agentic-canvas/use-view-state.ts

import { useMemo } from 'react';
import { useAtom } from 'jotai';
import { currentViewAtom, viewParamsAtom } from '@/lib/agentic/atoms';

const VIEW_ROUTES: Record<string, { view: string; paramKeys: string[] }> = {
  'portfolio': { view: 'admin.portfolio', paramKeys: [] },
  'benchmarks': { view: 'admin.benchmarks', paramKeys: [] },
  'distributions': { view: 'admin.distributions', paramKeys: [] },
  'rmint-revenue': { view: 'admin.rmint-revenue', paramKeys: [] },
  'restaurant/:id': { view: 'restaurant.overview', paramKeys: ['restaurantId'] },
  'restaurant/:id/financials': { view: 'restaurant.financials', paramKeys: ['restaurantId'] },
  'restaurant/:id/lifecycle': { view: 'restaurant.lifecycle', paramKeys: ['restaurantId'] },
  'restaurant/:id/investors': { view: 'restaurant.investors', paramKeys: ['restaurantId'] },
  'restaurant/:id/investors/:investorId': {
    view: 'restaurant.investor-detail',
    paramKeys: ['restaurantId', 'investorId'],
  },
};

export function useViewState(segments: string[]) {
  const [, setCurrentView] = useAtom(currentViewAtom);
  const [, setViewParams] = useAtom(viewParamsAtom);

  return useMemo(() => {
    const { view, params } = matchRoute(segments, VIEW_ROUTES);
    setCurrentView(view);
    setViewParams(params);
    return { currentView: view, viewParams: params };
  }, [segments, setCurrentView, setViewParams]);
}
```

### View Caching

To avoid re-streaming agent enhancements on back-navigation, we cache resolved documents:

```typescript
// In AgenticCanvas:
const [viewCache, setViewCache] = useAtom(viewCacheAtom);

// After agent finishes streaming, cache the result
useEffect(() => {
  if (!isLoading && documentContent && currentView) {
    setViewCache(prev => new Map(prev).set(currentView, documentContent));
  }
}, [isLoading, documentContent, currentView]);

// On view change, check cache first
const cachedDoc = viewCache.get(currentView);
// If cached, render immediately; still send to agent for fresh enhancement
```

---

## 7. Route Structure

### Canvas Pages (catch-all routes)

```
src/app/(agentic)/
  layout.tsx                          # Shared layout: Sidebar + Canvas area
  admin/[[...view]]/page.tsx          # Admin canvas
  investor/[[...view]]/page.tsx       # Investor canvas
  chef/[[...view]]/page.tsx           # Chef canvas
```

The `[[...view]]` catch-all is **optional** (`[[` not `[`), so `/admin` with no segments renders the default view (dashboard/portfolio).

### Hard Screen Pages (kept as traditional routes)

```
src/app/
  auth/login/page.tsx
  auth/logout/page.tsx
  onboarding/page.tsx
  (features)/payment/page.tsx
  dev/test-accounts/page.tsx
```

### URL Examples

| URL | View ID | Params |
|-----|---------|--------|
| `/admin` | `admin.portfolio` | -- |
| `/admin/portfolio` | `admin.portfolio` | -- |
| `/admin/benchmarks` | `admin.benchmarks` | -- |
| `/admin/restaurant/abc-123` | `restaurant.overview` | `restaurantId: "abc-123"` |
| `/admin/restaurant/abc-123/financials` | `restaurant.financials` | `restaurantId: "abc-123"` |
| `/admin/restaurant/abc-123/lifecycle` | `restaurant.lifecycle` | `restaurantId: "abc-123"` |
| `/investor` | `investor.browse` | -- |
| `/investor/portfolio` | `investor.portfolio` | -- |
| `/investor/profile` | `investor.profile` | -- |
| `/chef/abc-123` | `chef.dashboard` | `restaurantId: "abc-123"` |

---

## 8. Layout Architecture

### Agentic Layout (shared by all three canvas pages)

```typescript
// src/app/(agentic)/layout.tsx

import { Sidebar } from '@/components/ui/sidebar/sidebar';

export default function AgenticLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex h-screen overflow-hidden">
      <Sidebar />
      <main className="flex-1 min-w-0 flex flex-col overflow-hidden">
        {children}
      </main>
    </div>
  );
}
```

### Canvas Page (one per role, identical structure)

```typescript
// src/app/(agentic)/admin/[[...view]]/page.tsx

import { AgenticCanvas } from '@/features/agentic-canvas/AgenticCanvas';

interface PageProps {
  params: Promise<{ view?: string[] }>;
}

export default async function AdminCanvasPage({ params }: PageProps) {
  const { view = [] } = await params;
  return <AgenticCanvas role="admin" viewSegments={view} />;
}
```

Investor and chef pages are identical except for the `role` prop.

---

## 9. File Structure

```
src/features/agentic-canvas/
  AgenticCanvas.tsx              # Main canvas component
  AgentBar.tsx                   # Bottom command bar
  ActionLinkHandler.tsx          # agent:// link interceptor
  resolve-document.ts            # Template interpolation + agent slot injection
  use-view-state.ts              # URL segments → view ID + params
  view-registry.ts               # Maps view IDs to template strings
  card-registry.ts               # Maps card type strings to React components
  streamdown-config.ts           # Streamdown plugin assembly
  streamdown-card-plugin.ts      # Custom :::card directive plugin

src/lib/agentic/
  atoms.ts                       # Jotai atoms for canvas state
  types.ts                       # Shared types (AgenticView, CardProps, etc.)
```

---

*Previous: [00-OVERVIEW.md](./00-OVERVIEW.md) | Next: [02-CARD-SYSTEM.md](./02-CARD-SYSTEM.md)*
