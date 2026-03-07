# 03 -- View Templates: Composable Markdown Views

**Parent:** [00-OVERVIEW.md](./00-OVERVIEW.md)
**Depends On:** [01-AGENTIC-CANVAS.md](./01-AGENTIC-CANVAS.md), [02-CARD-SYSTEM.md](./02-CARD-SYSTEM.md)

---

## Table of Contents

1. [How Templates Work](#1-how-templates-work)
2. [ViewRegistry](#2-viewregistry)
3. [Template Syntax Reference](#3-template-syntax-reference)
4. [Admin Templates](#4-admin-templates)
5. [Restaurant Templates](#5-restaurant-templates)
6. [Investor Templates](#6-investor-templates)
7. [Chef Templates](#7-chef-templates)
8. [File Structure](#8-file-structure)

---

## 1. How Templates Work

A view template is a markdown file with three types of content:

1. **Static markdown** -- headings, text, separators (renders instantly)
2. **Card directives** -- `:::card[type]{props}:::` (cards mount and fetch their own data)
3. **Agent-slot markers** -- `<!-- agent-slot: key -->` (agent streams content here)

The template provides a **deterministic skeleton** that renders instantly. Cards populate with data via React Query. The agent enhances designated slots with insights, recommendations, and commentary.

### Template Params

Templates use `{paramName}` placeholders that are interpolated from URL segments:

```markdown
# {restaurantName} -- Financial Overview

:::card[stats-grid]{source="finance-summary" restaurantId="{restaurantId}"}:::
```

When the URL is `/admin/restaurant/abc-123/financials`, the `resolveDocument` function replaces `{restaurantId}` with `abc-123`. The `{restaurantName}` is resolved by the agent or a lightweight pre-fetch.

### Agent-Slot Protocol

The agent's response uses a structured format to fill specific slots:

```
---slot:financial-insight---
Revenue trending up 8% MoM. Food cost ratio is healthy at 32%.
Consider reviewing the catering spike on Mar 3 ($4,200 single order).
---end-slot---

---slot:recommendations---
1. Run a Q1 distribution -- $12,400 distributable profit available
2. Review chef vesting cliff approaching in April
---end-slot---
```

Unfilled slots render as empty space (no visual artifact).

---

## 2. ViewRegistry

```typescript
// src/features/agentic-canvas/view-registry.ts

import type { UserRole } from '@/lib/agentic/types';

interface ViewTemplate {
  id: string;
  role: UserRole;
  template: string;                // markdown content
  agentPrompt: string;             // instructions for agent enhancement
  requiredParams: string[];        // params that must be in URL
  defaultTitle: string;
}

class ViewRegistryImpl {
  private views = new Map<string, ViewTemplate>();

  register(view: ViewTemplate): void {
    this.views.set(view.id, view);
  }

  get(id: string): ViewTemplate | undefined {
    return this.views.get(id);
  }

  getByRole(role: UserRole): ViewTemplate[] {
    return [...this.views.values()].filter(v => v.role === role);
  }
}

export const viewRegistry = new ViewRegistryImpl();
```

### Registration

```typescript
// src/lib/agentic/view-templates/_registry.ts

import { viewRegistry } from '@/features/agentic-canvas/view-registry';

import { adminPortfolio } from './admin-portfolio';
import { adminBenchmarks } from './admin-benchmarks';
import { adminDistributions } from './admin-distributions';
import { adminRmintRevenue } from './admin-rmint-revenue';
import { restaurantOverview } from './restaurant-overview';
import { restaurantFinancials } from './restaurant-financials';
import { restaurantLifecycle } from './restaurant-lifecycle';
import { restaurantInvestors } from './restaurant-investors';
import { restaurantInvestorDetail } from './restaurant-investor-detail';
import { investorBrowse } from './investor-browse';
import { investorPortfolio } from './investor-portfolio';
import { investorProfile } from './investor-profile';
import { investorBanking } from './investor-banking';
import { investorWallet } from './investor-wallet';
import { chefDashboard } from './chef-dashboard';

[
  adminPortfolio, adminBenchmarks, adminDistributions, adminRmintRevenue,
  restaurantOverview, restaurantFinancials, restaurantLifecycle,
  restaurantInvestors, restaurantInvestorDetail,
  investorBrowse, investorPortfolio, investorProfile, investorBanking, investorWallet,
  chefDashboard,
].forEach(v => viewRegistry.register(v));
```

---

## 3. Template Syntax Reference

| Syntax | Renders As | Example |
|--------|-----------|---------|
| `# Heading` | H1 | `# {restaurantName} -- Overview` |
| `:::card[type]{props}:::` | React card component | `:::card[stats-grid]{source="finance-summary"}:::` |
| `<!-- agent-slot: key -->` | Agent-streamed content | `<!-- agent-slot: insight -->` |
| `[Label](agent://...)` | Action button | `[Record Sale](agent://form/record-sale)` |
| `` ```mermaid `` | Mermaid diagram | Phase progress, dependency graphs |
| `> blockquote` | Agent commentary styling | `> Revenue is up 8%...` |
| `| table |` | GFM table | Event history, structured data |

---

## 4. Admin Templates

### admin.portfolio

**View ID:** `admin.portfolio`
**Route:** `/admin` or `/admin/portfolio`
**Replaces:** V4 portfolio page + `AdminPortfolio` component

```markdown
# Restaurant Portfolio

:::card[stats-grid]{source="portfolio-summary"}:::

---

## Active Restaurants

:::card[data-table]{
  source="portfolio-restaurants"
  columns="name,status,revenueMtd,profitMtd,margin,phase"
}:::

<!-- agent-slot: portfolio-insight -->

---

## Quick Actions

:::card[action-group]{items="Onboard New Restaurant|agent://navigate/onboard,View Benchmarks|agent://navigate/benchmarks,Distribution Queue|agent://navigate/distributions"}:::
```

**Agent Prompt:**
```
Analyze the restaurant portfolio. Highlight top/bottom performers,
revenue trends, and any restaurants needing attention. Flag any
distributions that are pending approval.
```

### admin.benchmarks

**View ID:** `admin.benchmarks`
**Route:** `/admin/benchmarks`
**Replaces:** V4 benchmarks page + `AdminBenchmarks` component

```markdown
# Network Benchmarks

:::card[stats-grid]{source="network-benchmarks"}:::

---

## Revenue Distribution Across Network

:::card[chart]{type="comparison" source="benchmark-revenue" range="6m"}:::

<!-- agent-slot: benchmark-insight -->

---

## Restaurant Rankings

:::card[data-table]{
  source="portfolio-restaurants"
  columns="name,revenueMtd,profitMtd,margin,status"
}:::
```

### admin.distributions

**View ID:** `admin.distributions`
**Route:** `/admin/distributions`
**Replaces:** V4 distribution queue page + `AdminDistributionQueue` component

```markdown
# Distribution Queue

:::card[stats-grid]{source="distribution-summary"}:::

---

## Pending Distributions

:::card[data-table]{
  source="distribution-queue"
  columns="restaurantName,quarter,grossRevenue,distributableAmount,status,actions"
}:::

<!-- agent-slot: distribution-insight -->
```

### admin.rmint-revenue

**View ID:** `admin.rmint-revenue`
**Route:** `/admin/rmint-revenue`
**Replaces:** V4 RMINT revenue page + `AdminRmintRevenue` component

```markdown
# RMINT Platform Revenue

:::card[stats-grid]{source="rmint-revenue-summary"}:::

---

## Revenue Trend

:::card[chart]{type="revenue-line" source="rmint-revenue-trend" range="12m"}:::

<!-- agent-slot: revenue-insight -->

---

## Revenue by Restaurant

:::card[data-table]{
  source="rmint-revenue-breakdown"
  columns="restaurantName,revenueMtd,platformFee,feeRate"
}:::
```

---

## 5. Restaurant Templates

### restaurant.overview

**View ID:** `restaurant.overview`
**Route:** `/admin/restaurant/{restaurantId}`
**Replaces:** V4 restaurant overview page

```markdown
# {restaurantName}

:::card[lifecycle-strip]{restaurantId="{restaurantId}"}:::

:::card[stats-grid]{source="finance-summary" restaurantId="{restaurantId}"}:::

---

## On-Chain Status

:::card[token-overview]{restaurantId="{restaurantId}"}:::

:::card[compliance-status]{restaurantId="{restaurantId}"}:::

<!-- agent-slot: overview-insight -->

---

## Quick Actions

:::card[action-group]{items="View Financials|agent://navigate/restaurant/{restaurantId}/financials,View Lifecycle|agent://navigate/restaurant/{restaurantId}/lifecycle,View Investors|agent://navigate/restaurant/{restaurantId}/investors"}:::
```

### restaurant.financials

**View ID:** `restaurant.financials`
**Route:** `/admin/restaurant/{restaurantId}/financials`
**Replaces:** V4 financials, sales, expenses, and analytics pages (4 pages consolidated into 1 template)

```markdown
# {restaurantName} -- Financials

:::card[stats-grid]{source="finance-summary" restaurantId="{restaurantId}"}:::

---

## Profit & Loss -- Current Month

:::card[pnl-table]{restaurantId="{restaurantId}" period="mtd"}:::

:::card[chart]{type="revenue-expense" restaurantId="{restaurantId}" range="6m"}:::

<!-- agent-slot: financial-insight -->

---

## Recent Sales

:::card[data-table]{source="restaurant-sales" restaurantId="{restaurantId}" limit="10"}:::

:::card[form-sale]{restaurantId="{restaurantId}"}:::

---

## Recent Expenses

:::card[data-table]{source="restaurant-expenses" restaurantId="{restaurantId}" limit="10"}:::

:::card[form-expense]{restaurantId="{restaurantId}"}:::

---

<!-- agent-slot: recommendations -->
```

### restaurant.lifecycle

**View ID:** `restaurant.lifecycle`
**Route:** `/admin/restaurant/{restaurantId}/lifecycle`
**Replaces:** All V4 placeholder pages (token, treasury, compliance, settings, chef-vesting, AI performance -- ~15 pages)

This template is the **Lifecycle Plugin Architecture** document from `docs/LIFECYCLE_PLUGIN_ARCHITECTURE.md`. It is NOT a static template -- it is dynamically composed by the plugin registry's `composeDocument()` method. The canvas treats it as a special view that delegates to the lifecycle system.

```typescript
// In view-registry registration:
{
  id: 'restaurant.lifecycle',
  role: 'admin',
  template: null,  // No static template -- composed by lifecycle system
  agentPrompt: 'You are the lifecycle orchestrator agent...',
  requiredParams: ['restaurantId'],
  defaultTitle: 'Restaurant Lifecycle',
}
```

The canvas detects `template: null` and calls the lifecycle document composer instead. See `docs/LIFECYCLE_PLUGIN_ARCHITECTURE.md` for full details of how plugin sections compose the document.

### restaurant.investors

**View ID:** `restaurant.investors`
**Route:** `/admin/restaurant/{restaurantId}/investors`
**Replaces:** V4 investors page

```markdown
# {restaurantName} -- Investors

:::card[stats-grid]{source="investor-summary" restaurantId="{restaurantId}"}:::

---

## Investor Registry

:::card[data-table]{
  source="restaurant-investors"
  restaurantId="{restaurantId}"
  columns="name,walletAddress,tokenBalance,ownershipPct,totalInvested,kycStatus"
}:::

<!-- agent-slot: investor-insight -->
```

### restaurant.investor-detail

**View ID:** `restaurant.investor-detail`
**Route:** `/admin/restaurant/{restaurantId}/investors/{investorId}`
**Replaces:** V4 investor detail page

```markdown
# Investor Detail

:::card[stats-grid]{source="investor-detail" restaurantId="{restaurantId}" investorId="{investorId}"}:::

---

## Investment Performance

:::card[chart]{type="revenue-line" source="investor-returns" restaurantId="{restaurantId}" investorId="{investorId}" range="12m"}:::

:::card[chart]{type="waterfall" source="investor-waterfall" restaurantId="{restaurantId}" investorId="{investorId}"}:::

<!-- agent-slot: investor-analysis -->

---

## Distribution History

:::card[data-table]{
  source="investor-distributions"
  restaurantId="{restaurantId}"
  investorId="{investorId}"
  columns="quarter,grossRevenue,investorShare,status,paidAt"
}:::
```

---

## 6. Investor Templates

### investor.browse

**View ID:** `investor.browse`
**Route:** `/investor` or `/investor/browse`
**Replaces:** V4 browse page + ornate investment cards

```markdown
# Browse Investment Opportunities

<!-- agent-slot: market-summary -->

---

## Active Offerings

:::card[data-table]{
  source="active-offerings"
  columns="restaurantName,location,tokenSymbol,pricePerToken,raised,hardCap,daysLeft"
}:::

<!-- agent-slot: featured-recommendation -->
```

### investor.portfolio

**View ID:** `investor.portfolio`
**Route:** `/investor/portfolio`
**Replaces:** V4 portfolio page + ornate portfolio cards

```markdown
# My Portfolio

:::card[stats-grid]{source="investor-portfolio"}:::

---

## My Holdings

:::card[data-table]{
  source="my-holdings"
  columns="restaurantName,tokenSymbol,balance,ownershipPct,currentValue,totalDividends"
}:::

:::card[chart]{type="portfolio-allocation" source="my-allocation"}:::

<!-- agent-slot: portfolio-insight -->

---

## Claimable Revenue

:::card[revenue-claim]{investorAddress="{walletAddress}"}:::
```

### investor.profile

**View ID:** `investor.profile`
**Route:** `/investor/profile`
**Replaces:** V4 profile details + KYC status pages

```markdown
# My Profile

:::card[form-profile]{}:::

---

## KYC Status

:::card[stats-grid]{source="kyc-status"}:::

<!-- agent-slot: kyc-guidance -->
```

### investor.banking

**View ID:** `investor.banking`
**Route:** `/investor/banking`
**Replaces:** V4 bank accounts + bank transfer pages

```markdown
# Banking & Transfers

:::card[stats-grid]{source="bank-summary"}:::

---

## Linked Accounts

:::card[data-table]{source="bank-accounts" columns="bankName,last4,status,addedAt"}:::

<!-- agent-slot: banking-guidance -->

---

## Recent Transactions

:::card[data-table]{source="bank-transactions" columns="date,type,amount,status,bankAccount"}:::
```

### investor.wallet

**View ID:** `investor.wallet`
**Route:** `/investor/wallet`
**Replaces:** V4 smart account + signers + personal wallet pages (3 pages consolidated)

```markdown
# My Wallet

:::card[stats-grid]{source="wallet-summary"}:::

---

## Smart Account

:::card[wallet-card]{type="smart-account"}:::

<!-- agent-slot: wallet-guidance -->

---

## Linked External Wallets

:::card[data-table]{source="linked-wallets" columns="address,label,linkedAt"}:::
```

---

## 7. Chef Templates

### chef.dashboard

**View ID:** `chef.dashboard`
**Route:** `/chef/{restaurantId}`
**Replaces:** V4 chef dashboard + all chef sub-pages

```markdown
# {restaurantName} -- Operations

:::card[stats-grid]{source="finance-summary" restaurantId="{restaurantId}"}:::

---

## Today's Sales

:::card[data-table]{source="restaurant-sales" restaurantId="{restaurantId}" limit="10"}:::

:::card[form-sale]{restaurantId="{restaurantId}"}:::

---

## Vesting Status

:::card[vesting-schedule]{restaurantId="{restaurantId}" chefAddress="{walletAddress}"}:::

<!-- agent-slot: operations-insight -->

---

## Quick Actions

:::card[action-group]{items="Record Expense|agent://form/record-expense,View P&L|agent://navigate/{restaurantId}/financials,My Profile|agent://navigate/profile"}:::
```

---

## 8. File Structure

```
src/lib/agentic/view-templates/
  _registry.ts                    # Registers all templates
  admin-portfolio.ts              # admin.portfolio template + agent prompt
  admin-benchmarks.ts             # admin.benchmarks
  admin-distributions.ts          # admin.distributions
  admin-rmint-revenue.ts          # admin.rmint-revenue
  restaurant-overview.ts          # restaurant.overview
  restaurant-financials.ts        # restaurant.financials
  restaurant-lifecycle.ts         # restaurant.lifecycle (delegates to plugin system)
  restaurant-investors.ts         # restaurant.investors
  restaurant-investor-detail.ts   # restaurant.investor-detail
  investor-browse.ts              # investor.browse
  investor-portfolio.ts           # investor.portfolio
  investor-profile.ts             # investor.profile
  investor-banking.ts             # investor.banking
  investor-wallet.ts              # investor.wallet
  chef-dashboard.ts               # chef.dashboard
```

Each file exports a `ViewTemplate` object:

```typescript
// src/lib/agentic/view-templates/restaurant-financials.ts

import type { ViewTemplate } from '@/features/agentic-canvas/view-registry';

export const restaurantFinancials: ViewTemplate = {
  id: 'restaurant.financials',
  role: 'admin',
  requiredParams: ['restaurantId'],
  defaultTitle: 'Restaurant Financials',
  agentPrompt: `Analyze the financial performance of restaurant {restaurantId}.
    Highlight revenue trends, expense anomalies, margin changes.
    Compare to network averages if available.
    Suggest actionable improvements.`,
  template: `# {restaurantName} -- Financials

:::card[stats-grid]{source="finance-summary" restaurantId="{restaurantId}"}:::

---

## Profit & Loss -- Current Month
...`,
};
```

---

*Previous: [02-CARD-SYSTEM.md](./02-CARD-SYSTEM.md) | Next: [04-AGENT-ARCHITECTURE.md](./04-AGENT-ARCHITECTURE.md)*
