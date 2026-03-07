# 02 -- Card System: Embeddable UI Components

**Parent:** [00-OVERVIEW.md](./00-OVERVIEW.md)
**Depends On:** [01-AGENTIC-CANVAS.md](./01-AGENTIC-CANVAS.md)

---

## Table of Contents

1. [Card Architecture](#1-card-architecture)
2. [CardRegistry](#2-cardregistry)
3. [Base Card Contract](#3-base-card-contract)
4. [Data Cards](#4-data-cards)
5. [Visualization Cards](#5-visualization-cards)
6. [Form Cards](#6-form-cards)
7. [Action Cards](#7-action-cards)
8. [On-Chain Cards](#8-on-chain-cards)
9. [File Structure](#9-file-structure)

---

## 1. Card Architecture

Cards are self-contained React components that agents embed within Streamdown documents. Each card:

- **Owns its data**: Fetches via React Query, independent of the document
- **Owns its mutations**: Forms submit to API, show success/error states internally
- **Owns its loading state**: Shows Skeleton while fetching, not a blank space
- **Is stateless from the agent's perspective**: Agent places the card with props; card handles the rest
- **Is reusable across views**: The same `data-table` card works in financials, sales, expenses, investors

### How Cards Appear in Markdown

Agents (or templates) write card directives in markdown:

```markdown
:::card[stats-grid]{source="finance-summary" restaurantId="abc-123"}:::
```

Streamdown's card plugin parses this into a React component mount:

```tsx
<StatsGrid source="finance-summary" restaurantId="abc-123" />
```

### Prop Serialization

All props in the markdown directive are **strings**. Each card component is responsible for parsing props into the correct types:

```typescript
interface DataTableCardProps {
  source: string;         // API data source key
  restaurantId?: string;  // parsed from string
  limit?: string;         // parsed to number internally
  columns?: string;       // comma-separated, parsed to string[]
}
```

---

## 2. CardRegistry

```typescript
// src/features/agentic-canvas/card-registry.ts

import type { ComponentType } from 'react';

type CardComponent = ComponentType<Record<string, string>>;

class CardRegistryImpl {
  private cards = new Map<string, CardComponent>();

  register(type: string, component: CardComponent): void {
    this.cards.set(type, component);
  }

  get(type: string): CardComponent | undefined {
    return this.cards.get(type);
  }

  getAll(): Map<string, CardComponent> {
    return new Map(this.cards);
  }
}

export const cardRegistry = new CardRegistryImpl();
```

### Registration (at app init)

```typescript
// src/features/agentic-cards/_registry.ts

import { cardRegistry } from '@/features/agentic-canvas/card-registry';

import { StatsGrid } from './StatsGrid';
import { DataTable } from './DataTable';
import { Chart } from './Chart';
import { PnlTable } from './PnlTable';
import { FormSale } from './FormSale';
import { FormExpense } from './FormExpense';
import { FormProfile } from './FormProfile';
import { ActionGroup } from './ActionGroup';
import { StatusBadge } from './StatusBadge';
import { LifecycleStrip } from './LifecycleStrip';
import { TokenOverview } from './TokenOverview';
import { ComplianceStatus } from './ComplianceStatus';
import { VestingSchedule } from './VestingSchedule';
import { SaleProgress } from './SaleProgress';
import { RevenueClaim } from './RevenueClaim';

cardRegistry.register('stats-grid', StatsGrid);
cardRegistry.register('data-table', DataTable);
cardRegistry.register('chart', Chart);
cardRegistry.register('pnl-table', PnlTable);
cardRegistry.register('form-sale', FormSale);
cardRegistry.register('form-expense', FormExpense);
cardRegistry.register('form-profile', FormProfile);
cardRegistry.register('action-group', ActionGroup);
cardRegistry.register('status-badge', StatusBadge);
cardRegistry.register('lifecycle-strip', LifecycleStrip);
cardRegistry.register('token-overview', TokenOverview);
cardRegistry.register('compliance-status', ComplianceStatus);
cardRegistry.register('vesting-schedule', VestingSchedule);
cardRegistry.register('sale-progress', SaleProgress);
cardRegistry.register('revenue-claim', RevenueClaim);
```

---

## 3. Base Card Contract

Every card follows this pattern:

```typescript
// src/features/agentic-cards/base.ts

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';

interface CardWrapperProps {
  title?: string;
  children: React.ReactNode;
  isLoading?: boolean;
  error?: string;
  className?: string;
}

export function CardWrapper({ title, children, isLoading, error, className }: CardWrapperProps) {
  if (error) {
    return (
      <Card className={className}>
        {title && <CardHeader><CardTitle className="text-sm">{title}</CardTitle></CardHeader>}
        <CardContent>
          <p className="text-sm text-destructive">{error}</p>
        </CardContent>
      </Card>
    );
  }

  if (isLoading) {
    return (
      <Card className={className}>
        {title && <CardHeader><CardTitle className="text-sm">{title}</CardTitle></CardHeader>}
        <CardContent className="space-y-2">
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-3/4" />
          <Skeleton className="h-4 w-1/2" />
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className={className}>
      {title && <CardHeader><CardTitle className="text-sm">{title}</CardTitle></CardHeader>}
      <CardContent>{children}</CardContent>
    </Card>
  );
}
```

---

## 4. Data Cards

### stats-grid

Displays a grid of KPI values. Used in almost every view.

**Directive:**
```markdown
:::card[stats-grid]{source="finance-summary" restaurantId="abc-123"}:::
```

**Data Sources:**

| Source Key | API Endpoint | Fields |
|------------|-------------|--------|
| `finance-summary` | `GET /api/finance/restaurants/:id/summary` | revenue, expenses, profit, margin |
| `portfolio-summary` | `GET /api/restaurants` | totalRestaurants, totalRevenue, avgMargin |
| `investor-portfolio` | `GET /api/investor/portfolio` | holdings, totalValue, totalDividends |
| `network-benchmarks` | `GET /api/restaurants/network/benchmarks` | avgRevenue, avgProfit, topPerformer |

**Component:**

```typescript
// src/features/agentic-cards/StatsGrid.tsx

'use client';

import { useQuery } from '@tanstack/react-query';
import { CardWrapper } from './base';

const SOURCE_ENDPOINTS: Record<string, string> = {
  'finance-summary': '/api/finance/restaurants/{restaurantId}/summary',
  'portfolio-summary': '/api/restaurants',
  'network-benchmarks': '/api/restaurants/network/benchmarks',
};

interface StatsGridProps {
  source: string;
  restaurantId?: string;
}

export function StatsGrid({ source, restaurantId }: StatsGridProps) {
  const endpoint = SOURCE_ENDPOINTS[source]?.replace('{restaurantId}', restaurantId ?? '');

  const { data, isLoading, error } = useQuery({
    queryKey: ['stats-grid', source, restaurantId],
    queryFn: () => fetch(endpoint, { credentials: 'include' }).then(r => r.json()),
    enabled: !!endpoint,
  });

  return (
    <CardWrapper isLoading={isLoading} error={error?.message}>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {data && Object.entries(data.stats ?? data).map(([key, value]) => (
          <div key={key} className="space-y-1">
            <p className="text-xs text-muted-foreground uppercase tracking-wider">
              {formatLabel(key)}
            </p>
            <p className="text-2xl font-semibold tabular-nums">
              {formatValue(key, value as string | number)}
            </p>
          </div>
        ))}
      </div>
    </CardWrapper>
  );
}
```

### data-table

Generic sortable, filterable table. Used for sales, expenses, investors, distributions.

**Directive:**
```markdown
:::card[data-table]{source="restaurant-sales" restaurantId="abc-123" limit="10"}:::
```

**Data Sources:**

| Source Key | API Endpoint |
|------------|-------------|
| `restaurant-sales` | `GET /api/finance/restaurants/:id/sales` |
| `restaurant-expenses` | `GET /api/finance/restaurants/:id/expenses` |
| `restaurant-investors` | `GET /api/finance/restaurants/:id/investors` |
| `restaurant-distributions` | `GET /api/finance/restaurants/:id/distributions` |
| `restaurant-journal` | `GET /api/finance/restaurants/:id/journal` |
| `bank-transactions` | `GET /api/bank-transactions` |
| `portfolio-restaurants` | `GET /api/restaurants` |

**Component:**

```typescript
// src/features/agentic-cards/DataTable.tsx

'use client';

import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from '@/components/ui/table';
import { CardWrapper } from './base';

interface DataTableProps {
  source: string;
  restaurantId?: string;
  limit?: string;
  columns?: string;
}

export function DataTable({ source, restaurantId, limit, columns }: DataTableProps) {
  const [sortKey, setSortKey] = useState<string | null>(null);
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('desc');

  const endpoint = resolveEndpoint(source, restaurantId, limit);

  const { data, isLoading, error } = useQuery({
    queryKey: ['data-table', source, restaurantId, limit],
    queryFn: () => fetch(endpoint, { credentials: 'include' }).then(r => r.json()),
    enabled: !!endpoint,
  });

  const rows = Array.isArray(data) ? data : data?.items ?? [];
  const columnKeys = columns?.split(',').map(c => c.trim()) ?? inferColumns(rows[0]);

  const sorted = sortKey
    ? [...rows].sort((a, b) => {
        const av = a[sortKey], bv = b[sortKey];
        const cmp = av < bv ? -1 : av > bv ? 1 : 0;
        return sortDir === 'asc' ? cmp : -cmp;
      })
    : rows;

  return (
    <CardWrapper isLoading={isLoading} error={error?.message}>
      <div className="overflow-x-auto">
        <Table>
          <TableHeader>
            <TableRow>
              {columnKeys.map(col => (
                <TableHead
                  key={col}
                  className="cursor-pointer select-none"
                  onClick={() => {
                    setSortDir(sortKey === col && sortDir === 'desc' ? 'asc' : 'desc');
                    setSortKey(col);
                  }}
                >
                  {formatLabel(col)}
                  {sortKey === col && (sortDir === 'asc' ? ' ↑' : ' ↓')}
                </TableHead>
              ))}
            </TableRow>
          </TableHeader>
          <TableBody>
            {sorted.map((row, i) => (
              <TableRow key={row.id ?? i}>
                {columnKeys.map(col => (
                  <TableCell key={col}>{formatCellValue(col, row[col])}</TableCell>
                ))}
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </CardWrapper>
  );
}
```

### pnl-table

Dedicated P&L statement table using the pnl-engine from V4.

**Directive:**
```markdown
:::card[pnl-table]{restaurantId="abc-123" period="mtd"}:::
```

**Component:**

```typescript
// src/features/agentic-cards/PnlTable.tsx

'use client';

import { useQuery } from '@tanstack/react-query';
import { Table, TableBody, TableCell, TableRow } from '@/components/ui/table';
import { CardWrapper } from './base';
import { cn } from '@/lib/utils';

interface PnlTableProps {
  restaurantId: string;
  period?: string;   // 'today' | 'mtd' | 'ytd' | 'YYYY-MM'
}

export function PnlTable({ restaurantId, period = 'mtd' }: PnlTableProps) {
  const { data, isLoading, error } = useQuery({
    queryKey: ['pnl', restaurantId, period],
    queryFn: () =>
      fetch(`/api/finance/restaurants/${restaurantId}/pnl?period=${period}`, {
        credentials: 'include',
      }).then(r => r.json()),
  });

  if (!data) return <CardWrapper isLoading={isLoading} error={error?.message}><div /></CardWrapper>;

  const { revenue, cogs, grossProfit, opex, netIncome, items } = data;

  return (
    <CardWrapper>
      <Table>
        <TableBody>
          {items.map((item: PnlLineItem) => (
            <TableRow
              key={item.label}
              className={cn(item.isSummary && 'font-semibold border-t-2')}
            >
              <TableCell className={cn(item.indent && 'pl-6')}>
                {item.label}
              </TableCell>
              <TableCell className="text-right tabular-nums">
                {formatCurrency(item.amount)}
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </CardWrapper>
  );
}
```

---

## 5. Visualization Cards

### chart

Recharts wrapper supporting line, bar, area, and waterfall chart types.

**Directive:**
```markdown
:::card[chart]{type="revenue-line" restaurantId="abc-123" range="6m"}:::
```

**Chart Types:**

| Type | Recharts Component | Data Source |
|------|-------------------|-------------|
| `revenue-line` | `LineChart` | Monthly revenue from P&L |
| `revenue-expense` | `ComposedChart` (Bar + Line) | Revenue + expense overlay |
| `waterfall` | Custom `BarChart` | Revenue distribution waterfall |
| `comparison` | `LineChart` (multi-series) | Multiple restaurants overlaid |
| `distribution-bar` | `BarChart` | Distribution amounts by quarter |

**Component:**

```typescript
// src/features/agentic-cards/Chart.tsx

'use client';

import { useQuery } from '@tanstack/react-query';
import {
  LineChart, Line, BarChart, Bar, ComposedChart, Area,
  XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, Legend,
} from 'recharts';
import { CardWrapper } from './base';

interface ChartProps {
  type: string;
  restaurantId?: string;
  range?: string;          // '3m' | '6m' | '12m' | 'ytd'
  ids?: string;            // comma-separated for comparison
  height?: string;         // pixel height, default "300"
}

export function Chart({ type, restaurantId, range = '6m', ids, height = '300' }: ChartProps) {
  const { data, isLoading, error } = useQuery({
    queryKey: ['chart', type, restaurantId, range, ids],
    queryFn: () => fetchChartData(type, restaurantId, range, ids),
  });

  const h = parseInt(height, 10);

  return (
    <CardWrapper isLoading={isLoading} error={error?.message}>
      <ResponsiveContainer width="100%" height={h}>
        {renderChart(type, data)}
      </ResponsiveContainer>
    </CardWrapper>
  );
}

function renderChart(type: string, data: unknown) {
  switch (type) {
    case 'revenue-line':
      return (
        <LineChart data={data as ChartDataPoint[]}>
          <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
          <XAxis dataKey="month" className="text-xs" />
          <YAxis className="text-xs" />
          <Tooltip />
          <Line type="monotone" dataKey="revenue" className="stroke-primary" strokeWidth={2} />
        </LineChart>
      );
    case 'revenue-expense':
      return (
        <ComposedChart data={data as ChartDataPoint[]}>
          <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
          <XAxis dataKey="month" className="text-xs" />
          <YAxis className="text-xs" />
          <Tooltip />
          <Legend />
          <Bar dataKey="revenue" className="fill-primary" />
          <Bar dataKey="expenses" className="fill-destructive/50" />
          <Line type="monotone" dataKey="profit" className="stroke-chart-2" strokeWidth={2} />
        </ComposedChart>
      );
    default:
      return <div className="text-sm text-muted-foreground">Unknown chart type: {type}</div>;
  }
}
```

---

## 6. Form Cards

Form cards embed inline data entry within the document. They use react-hook-form + zod internally.

### form-sale

**Directive:**
```markdown
:::card[form-sale]{restaurantId="abc-123"}:::
```

**Component:**

```typescript
// src/features/agentic-cards/FormSale.tsx

'use client';

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { CardWrapper } from './base';
import { toast } from 'sonner';

const saleSchema = z.object({
  amount: z.string().min(1).transform(Number),
  description: z.string().min(1),
  category: z.enum(['dine_in', 'takeout', 'delivery', 'catering', 'other']),
});

type SaleFormValues = z.input<typeof saleSchema>;

interface FormSaleProps {
  restaurantId: string;
}

export function FormSale({ restaurantId }: FormSaleProps) {
  const queryClient = useQueryClient();

  const form = useForm<SaleFormValues>({
    resolver: zodResolver(saleSchema),
    defaultValues: { amount: '', description: '', category: 'dine_in' },
  });

  const mutation = useMutation({
    mutationFn: (values: SaleFormValues) =>
      fetch(`/api/finance/restaurants/${restaurantId}/sales`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify(values),
      }).then(r => {
        if (!r.ok) throw new Error('Failed to record sale');
        return r.json();
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['data-table', 'restaurant-sales', restaurantId] });
      queryClient.invalidateQueries({ queryKey: ['stats-grid', 'finance-summary', restaurantId] });
      queryClient.invalidateQueries({ queryKey: ['pnl', restaurantId] });
      form.reset();
      toast.success('Sale recorded');
    },
    onError: (err) => toast.error(err.message),
  });

  return (
    <CardWrapper title="Record Sale">
      <Form {...form}>
        <form onSubmit={form.handleSubmit(v => mutation.mutate(v))} className="flex gap-3 items-end">
          <FormField control={form.control} name="amount" render={({ field }) => (
            <FormItem className="flex-1">
              <FormLabel>Amount ($)</FormLabel>
              <FormControl><Input type="number" step="0.01" placeholder="0.00" {...field} /></FormControl>
              <FormMessage />
            </FormItem>
          )} />
          <FormField control={form.control} name="description" render={({ field }) => (
            <FormItem className="flex-1">
              <FormLabel>Description</FormLabel>
              <FormControl><Input placeholder="Lunch service" {...field} /></FormControl>
              <FormMessage />
            </FormItem>
          )} />
          <FormField control={form.control} name="category" render={({ field }) => (
            <FormItem>
              <FormLabel>Category</FormLabel>
              <Select onValueChange={field.onChange} defaultValue={field.value}>
                <FormControl><SelectTrigger className="w-32"><SelectValue /></SelectTrigger></FormControl>
                <SelectContent>
                  <SelectItem value="dine_in">Dine In</SelectItem>
                  <SelectItem value="takeout">Takeout</SelectItem>
                  <SelectItem value="delivery">Delivery</SelectItem>
                  <SelectItem value="catering">Catering</SelectItem>
                  <SelectItem value="other">Other</SelectItem>
                </SelectContent>
              </Select>
              <FormMessage />
            </FormItem>
          )} />
          <Button type="submit" disabled={mutation.isPending}>
            {mutation.isPending ? 'Recording...' : 'Record'}
          </Button>
        </form>
      </Form>
    </CardWrapper>
  );
}
```

### form-expense

Same pattern as `form-sale`, posting to `POST /api/finance/restaurants/:id/expenses`. Includes account category select populated from chart of accounts.

### form-profile

Inline profile editor. Posts to `PUT /api/users/me/profile`. Uses existing zod schema from V4's `UserProfile` component.

---

## 7. Action Cards

### action-group

Renders a row of action buttons from agent-provided labels and links.

**Directive:**
```markdown
:::card[action-group]{items="Record Sale|agent://form/record-sale,View Full Log|agent://navigate/restaurant/abc/sales,Export PDF|agent://export/pdf"}:::
```

**Component:**

```typescript
// src/features/agentic-cards/ActionGroup.tsx

'use client';

import { Button } from '@/components/ui/button';
import { ActionLinkHandler } from '@/features/agentic-canvas/ActionLinkHandler';

interface ActionGroupProps {
  items: string;  // "Label|href,Label|href,..."
}

export function ActionGroup({ items }: ActionGroupProps) {
  const actions = items.split(',').map(item => {
    const [label, href] = item.split('|').map(s => s.trim());
    return { label, href };
  });

  return (
    <div className="flex flex-wrap gap-2 py-2">
      {actions.map(({ label, href }) => (
        <ActionLinkHandler key={label} href={href}>
          {label}
        </ActionLinkHandler>
      ))}
    </div>
  );
}
```

### status-badge

Displays a phase or plugin status indicator.

**Directive:**
```markdown
:::card[status-badge]{phase="BUILDOUT" label="Current Phase"}:::
```

### lifecycle-strip

Compact one-line lifecycle progress bar (from Lifecycle Plugin Architecture).

**Directive:**
```markdown
:::card[lifecycle-strip]{restaurantId="abc-123"}:::
```

Fetches lifecycle state from `GET /api/lifecycle/restaurants/:id` and renders a compact progress indicator.

---

## 8. On-Chain Cards

These cards read state from the blockchain via viem and display contract data. See `06-ONCHAIN-INTEGRATION.md` for full details.

### token-overview

Displays RMOTToken info: name, symbol, total supply, treasury balance, pause status.

**Directive:**
```markdown
:::card[token-overview]{restaurantId="abc-123"}:::
```

Uses `useRMOTToken` hook (migrated from V4) to read on-chain data.

### compliance-status

Displays IdentityRegistry + ComplianceModule state: verified investor count, jurisdiction rules, lockup status.

**Directive:**
```markdown
:::card[compliance-status]{restaurantId="abc-123"}:::
```

### vesting-schedule

Displays ChefVesting contract state: schedule, cliff, vested amount, claimable amount.

**Directive:**
```markdown
:::card[vesting-schedule]{restaurantId="abc-123" chefAddress="0x..."}:::
```

### sale-progress

Displays TokenSale contract state: soft/hard cap, amount raised, time remaining, investor count.

**Directive:**
```markdown
:::card[sale-progress]{restaurantId="abc-123"}:::
```

### revenue-claim

Displays RevenueDistributor state for an investor: epoch info, shares registered, claimable USDC, claim button.

**Directive:**
```markdown
:::card[revenue-claim]{restaurantId="abc-123" investorAddress="0x..."}:::
```

Includes a claim action button that triggers an on-chain transaction via the wallet card infrastructure.

---

## 9. File Structure

```
src/features/agentic-cards/
  _registry.ts               # Registers all cards with CardRegistry
  base.ts                    # CardWrapper base component

  # Data cards
  StatsGrid.tsx              # KPI grid
  DataTable.tsx              # Generic sortable table
  PnlTable.tsx               # P&L statement table

  # Visualization cards
  Chart.tsx                  # Recharts wrapper (line, bar, composed, waterfall)

  # Form cards
  FormSale.tsx               # Record sale inline form
  FormExpense.tsx            # Record expense inline form
  FormProfile.tsx            # Edit profile inline form

  # Action cards
  ActionGroup.tsx            # Action button row
  StatusBadge.tsx            # Phase/status indicator
  LifecycleStrip.tsx         # Mini lifecycle progress bar

  # On-chain cards
  TokenOverview.tsx          # RMOTToken info
  ComplianceStatus.tsx       # IdentityRegistry + ComplianceModule
  VestingSchedule.tsx        # ChefVesting state
  SaleProgress.tsx           # TokenSale progress
  RevenueClaim.tsx           # RevenueDistributor claim UI

  # Shared utilities
  format.ts                  # formatCurrency, formatLabel, formatCellValue
  endpoints.ts               # SOURCE_ENDPOINTS mapping
```

---

*Previous: [01-AGENTIC-CANVAS.md](./01-AGENTIC-CANVAS.md) | Next: [03-VIEW-TEMPLATES.md](./03-VIEW-TEMPLATES.md)*
