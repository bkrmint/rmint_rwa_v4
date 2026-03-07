# 05 -- Screen Consolidation: V4 to V5 Mapping

**Parent:** [00-OVERVIEW.md](./00-OVERVIEW.md)
**Depends On:** [03-VIEW-TEMPLATES.md](./03-VIEW-TEMPLATES.md)

---

## Table of Contents

1. [Summary](#1-summary)
2. [Hard Screens (Kept)](#2-hard-screens-kept)
3. [Admin Screens Consolidation](#3-admin-screens-consolidation)
4. [Investor Screens Consolidation](#4-investor-screens-consolidation)
5. [Chef Screens Consolidation](#5-chef-screens-consolidation)
6. [Public & Misc Screens](#6-public--misc-screens)
7. [V5 Route Map](#7-v5-route-map)
8. [Sidebar Navigation Changes](#8-sidebar-navigation-changes)

---

## 1. Summary

| Metric | V4 | V5 | Change |
|--------|-----|-----|--------|
| Total page.tsx files | 78 | 8 | -90% |
| Route groups | 8 | 3 | -63% |
| Layout files | 11 | 4 | -64% |
| View templates | 0 | 15 | New concept |
| Card components | 0 | 15 | New concept |
| AI integration points | 1 (CopilotKit sidebar) | Every view | Full coverage |

### V5 page.tsx Files (8 total)

| # | File | Type |
|---|------|------|
| 1 | `auth/login/page.tsx` | Hard screen |
| 2 | `auth/logout/page.tsx` | Hard screen |
| 3 | `onboarding/page.tsx` | Hard screen |
| 4 | `(features)/payment/page.tsx` | Hard screen |
| 5 | `dev/test-accounts/page.tsx` | Hard screen |
| 6 | `(agentic)/admin/[[...view]]/page.tsx` | Canvas |
| 7 | `(agentic)/investor/[[...view]]/page.tsx` | Canvas |
| 8 | `(agentic)/chef/[[...view]]/page.tsx` | Canvas |

---

## 2. Hard Screens (Kept)

These pages require precise, deterministic UI for security, legal compliance, or third-party integration reasons. They remain as traditional React page.tsx files.

### auth/login

- **V4 path:** `src/app/auth/login/page.tsx`
- **V5 path:** `src/app/auth/login/page.tsx` (unchanged)
- **Reason:** Alchemy Account Kit embedded authentication flow. Cannot be agent-composed.
- **Migration:** Copy as-is. Remove role-specific redirect pages (`/auth/admin/login`, `/auth/investor/login`, `/auth/chef/login`) -- the canvas handles role routing.

### auth/logout

- **V4 path:** `src/app/auth/logout/page.tsx`
- **V5 path:** `src/app/auth/logout/page.tsx` (unchanged)
- **Reason:** Session cleanup, cookie clearing. Deterministic flow.

### onboarding

- **V4 path:** `src/app/onboarding/page.tsx`
- **V5 path:** `src/app/onboarding/page.tsx` (unchanged)
- **Reason:** First-time flow with role selection, profile creation. Needs precise step control.
- **Migration:** Copy as-is. In V5, after onboarding completes, user lands on their role canvas.

### payment

- **V4 path:** `src/app/(features)/payment/page.tsx`
- **V5 path:** `src/app/(features)/payment/page.tsx` (unchanged)
- **Reason:** Stripe Elements integration, PCI compliance. Cannot be agent-composed.
- **Migration:** Copy the entire payment feature (page, layout, atoms, components).

### dev/test-accounts

- **V4 path:** `src/app/dev/test-accounts/page.tsx`
- **V5 path:** `src/app/dev/test-accounts/page.tsx` (unchanged)
- **Reason:** Dev tooling for role switching. Not user-facing.

---

## 3. Admin Screens Consolidation

### Global Admin Pages

| V4 Page | V4 Route | V5 View Template | V5 Route |
|---------|----------|-------------------|----------|
| `admin/restaurants/portfolio/page.tsx` | `/admin/restaurants/portfolio` | `admin.portfolio` | `/admin/portfolio` |
| `admin/restaurants/benchmarks/page.tsx` | `/admin/restaurants/benchmarks` | `admin.benchmarks` | `/admin/benchmarks` |
| `admin/distribution-queue/page.tsx` | `/admin/distribution-queue` | `admin.distributions` | `/admin/distributions` |
| `admin/rmint-revenue/page.tsx` | `/admin/rmint-revenue` | `admin.rmint-revenue` | `/admin/rmint-revenue` |
| `admin/restaurants/onboard/step1/page.tsx` | `/admin/restaurants/onboard/step1` | `admin.onboard` (lifecycle-driven) | `/admin/onboard` |
| `admin/restaurants/onboard/step2/page.tsx` | `/admin/restaurants/onboard/step2` | Subsumed into lifecycle onboarding | -- |
| `admin/restaurants/onboard/step3/page.tsx` | `/admin/restaurants/onboard/step3` | Subsumed into lifecycle onboarding | -- |

### Restaurant Hub Pages

All restaurant sub-pages consolidate into 3-4 view templates:

| V4 Page | V4 Route | V5 View Template | V5 Route |
|---------|----------|-------------------|----------|
| `[restaurantId]/overview/page.tsx` | `/admin/restaurants/{id}/overview` | `restaurant.overview` | `/admin/restaurant/{id}` |
| `[restaurantId]/financials/page.tsx` | `/admin/restaurants/{id}/financials` | `restaurant.financials` | `/admin/restaurant/{id}/financials` |
| `[restaurantId]/sales/page.tsx` | `/admin/restaurants/{id}/sales` | `restaurant.financials` (same template) | `/admin/restaurant/{id}/financials` |
| `[restaurantId]/expenses/page.tsx` | `/admin/restaurants/{id}/expenses` | `restaurant.financials` (same template) | `/admin/restaurant/{id}/financials` |
| `[restaurantId]/analytics/page.tsx` | `/admin/restaurants/{id}/analytics` | `restaurant.financials` (same template) | `/admin/restaurant/{id}/financials` |
| `[restaurantId]/investors/page.tsx` | `/admin/restaurants/{id}/investors` | `restaurant.investors` | `/admin/restaurant/{id}/investors` |
| `[restaurantId]/investors/[investorId]/page.tsx` | `/admin/restaurants/{id}/investors/{iid}` | `restaurant.investor-detail` | `/admin/restaurant/{id}/investors/{iid}` |
| `[restaurantId]/layout.tsx` | -- | Canvas handles layout | -- |

### Placeholder Pages (all subsumed into restaurant.lifecycle)

These V4 pages are stubs. They become sections in the lifecycle document:

| V4 Page | V4 Route | V5 Location |
|---------|----------|-------------|
| `token-sale/page.tsx` | `/admin/restaurants/{id}/token-sale` | Lifecycle: Token plugin section |
| `token-sales/page.tsx` | `/admin/restaurants/{id}/token-sales` | Lifecycle: Token plugin section |
| `token-sales/[addr]/manage/page.tsx` | `/admin/restaurants/{id}/token-sales/{addr}/manage` | Lifecycle: Token plugin section |
| `payouts/page.tsx` | `/admin/restaurants/{id}/payouts` | Lifecycle: Treasury plugin section |
| `financials-payouts/page.tsx` | `/admin/restaurants/{id}/financials-payouts` | Lifecycle: Finance + Treasury sections |
| `compliance/page.tsx` | `/admin/restaurants/{id}/compliance` | Lifecycle: Compliance plugin section |
| `compliance-settings/page.tsx` | `/admin/restaurants/{id}/compliance-settings` | Lifecycle: Compliance plugin section |
| `settings/page.tsx` | `/admin/restaurants/{id}/settings` | Lifecycle: Entity basics section |
| `restaurant-settings/page.tsx` | `/admin/restaurants/{id}/restaurant-settings` | Lifecycle: Entity basics section |
| `rmot-settings/page.tsx` | `/admin/restaurants/{id}/rmot-settings` | Lifecycle: Token plugin section |
| `treasury-safe/page.tsx` | `/admin/restaurants/{id}/treasury-safe` | Lifecycle: Treasury plugin section |
| `safe-contract/page.tsx` | `/admin/restaurants/{id}/safe-contract` | Lifecycle: Treasury plugin section |
| `treasury-allocations/page.tsx` | `/admin/restaurants/{id}/treasury-allocations` | Lifecycle: Treasury plugin section |
| `chef-vesting/page.tsx` | `/admin/restaurants/{id}/chef-vesting` | Lifecycle: Chef plugin section |
| `ai-performance/page.tsx` | `/admin/restaurants/{id}/ai-performance` | Lifecycle: Orchestrator insight |
| `ai-performance-view/page.tsx` | `/admin/restaurants/{id}/ai-performance-view` | Lifecycle: Orchestrator insight |

**Admin total: ~35 V4 pages → 4 view templates + 1 lifecycle document = 5 views**

---

## 4. Investor Screens Consolidation

| V4 Page | V4 Route | V5 View Template | V5 Route |
|---------|----------|-------------------|----------|
| `investor/browse/page.tsx` | `/investor/browse` | `investor.browse` | `/investor/browse` |
| `investor/myportfolio/page.tsx` | `/investor/myportfolio` | `investor.portfolio` | `/investor/portfolio` |
| `investor/invest/[offeringId]/page.tsx` | `/investor/invest/{id}` | `investor.browse` (detail mode) | `/investor/browse/{id}` |
| `investor/profile/details/page.tsx` | `/investor/profile/details` | `investor.profile` | `/investor/profile` |
| `investor/profile/kyc/page.tsx` | `/investor/profile/kyc` | `investor.profile` (KYC section) | `/investor/profile` |
| `investor/bank-transfer/page.tsx` | `/investor/bank-transfer` | `investor.banking` | `/investor/banking` |
| `investor/bank-accounts/page.tsx` | `/investor/bank-accounts` | `investor.banking` (same) | `/investor/banking` |
| `investor/banking/link/page.tsx` | `/investor/banking/link` | `investor.banking` (inline form) | `/investor/banking` |
| `investor/wallet/smart-account/page.tsx` | `/investor/wallet/smart-account` | `investor.wallet` | `/investor/wallet` |
| `investor/wallet/signers/page.tsx` | `/investor/wallet/signers` | `investor.wallet` (same) | `/investor/wallet` |
| `investor/wallet/personal/page.tsx` | `/investor/wallet/personal` | `investor.wallet` (same) | `/investor/wallet` |

**Investor total: ~20 V4 pages → 5 view templates**

---

## 5. Chef Screens Consolidation

| V4 Page | V4 Route | V5 View Template | V5 Route |
|---------|----------|-------------------|----------|
| `chef/[restaurantId]/page.tsx` | `/chef/{id}` | `chef.dashboard` | `/chef/{id}` |
| `chef/profile/details/page.tsx` | `/chef/profile/details` | `chef.profile` | `/chef/profile` |
| `chef/profile/kyc/page.tsx` | `/chef/profile/kyc` | `chef.profile` (same) | `/chef/profile` |
| `chef/bank-transfer/page.tsx` | `/chef/bank-transfer` | `chef.banking` | `/chef/banking` |
| `chef/wallet/smart-account/page.tsx` | `/chef/wallet/smart-account` | `chef.wallet` | `/chef/wallet` |
| `chef/wallet/signers/page.tsx` | `/chef/wallet/signers` | `chef.wallet` (same) | `/chef/wallet` |
| `chef/wallet/personal/page.tsx` | `/chef/wallet/personal` | `chef.wallet` (same) | `/chef/wallet` |
| `chef/account/identity/page.tsx` | `/chef/account/identity` | `chef.profile` | `/chef/profile` |
| `chef/account/wallet/overview/page.tsx` | `/chef/account/wallet/overview` | `chef.wallet` | `/chef/wallet` |
| `chef/account/wallet/signers/page.tsx` | `/chef/account/wallet/signers` | `chef.wallet` | `/chef/wallet` |
| `chef/account/wallet/external/page.tsx` | `/chef/account/wallet/external` | `chef.wallet` | `/chef/wallet` |

**Chef total: ~15 V4 pages → 4 view templates**

---

## 6. Public & Misc Screens

| V4 Page | Decision | Reason |
|---------|----------|--------|
| `campaign/[restaurantId]/page.tsx` | Keep as hard screen or separate public canvas | Public-facing, no auth required |
| `campaign/social-share/page.tsx` | Keep as hard screen | Social share demo |
| `campaign/demo/page.tsx` | Remove | Demo only |
| `dashboard/page.tsx` | Remove | Legacy placeholder |
| `transaction-history/page.tsx` | Remove | Subsumed into investor.banking |
| `typography-example/page.tsx` | Remove | Dev demo |
| `layout-test/page.tsx` | Remove | Dev demo |
| `auth/godmode/login/page.tsx` | Keep | Admin superuser access |

---

## 7. V5 Route Map

### Final Route Structure

```
src/app/
  layout.tsx                                    # Root: providers, fonts
  page.tsx                                      # Landing / redirect

  auth/
    login/page.tsx                              # Account Kit login
    logout/page.tsx                             # Session cleanup
    godmode/login/page.tsx                      # Superuser login

  onboarding/
    page.tsx                                    # Role selection + profile

  (features)/
    payment/
      page.tsx                                  # Stripe payment flow
      layout.tsx

  dev/
    test-accounts/page.tsx                      # Role switcher

  (agentic)/
    layout.tsx                                  # Sidebar + canvas area
    admin/
      [[...view]]/page.tsx                      # Admin canvas (catches all admin routes)
    investor/
      [[...view]]/page.tsx                      # Investor canvas
    chef/
      [[...view]]/page.tsx                      # Chef canvas

  (public)/
    campaign/
      [restaurantId]/page.tsx                   # Public campaign page
      [restaurantId]/layout.tsx
```

### Route Count

| Category | Count |
|----------|-------|
| Hard screen pages | 7 |
| Canvas pages | 3 |
| Public pages | 1 |
| **Total page.tsx** | **11** |

---

## 8. Sidebar Navigation Changes

The sidebar in V5 links to canvas view routes instead of separate pages.

### Admin Sidebar

| V4 Sidebar Item | V4 Route | V5 Route |
|----------------|----------|----------|
| Dashboard | `/admin/restaurants/portfolio` | `/admin/portfolio` |
| Restaurant Portfolio | `/admin/restaurants/portfolio` | `/admin/portfolio` |
| Onboard New Restaurant | `/admin/restaurants/onboard` | `/admin/onboard` |
| Benchmarks | `/admin/restaurants/benchmarks` | `/admin/benchmarks` |
| Distribution Queue | `/admin/distribution-queue` | `/admin/distributions` |
| RMINT Revenue | `/admin/rmint-revenue` | `/admin/rmint-revenue` |
| Users & Compliance | `#` (not implemented) | Agent Bar: "show compliance overview" |
| RMUSD Stablecoin | `#` (not implemented) | Future view template |
| Index Funds | `#` (not implemented) | Future view template |

### Investor Sidebar

| V4 Sidebar Item | V4 Route | V5 Route |
|----------------|----------|----------|
| Dashboard / Browse | `/investor/browse` | `/investor/browse` |
| My Portfolio | `/investor/myportfolio` | `/investor/portfolio` |
| Profile | `/investor/profile/details` | `/investor/profile` |
| Bank Transfer | `/investor/bank-transfer` | `/investor/banking` |
| Smart Account | `/investor/wallet/smart-account` | `/investor/wallet` |

### Chef Sidebar

| V4 Sidebar Item | V4 Route | V5 Route |
|----------------|----------|----------|
| Restaurant Dashboard | `/chef/{id}` | `/chef/{id}` |
| My Profile | `/chef/profile/details` | `/chef/profile` |
| Bank Transfer | `/chef/bank-transfer` | `/chef/banking` |
| My Wallet | `/chef/wallet/smart-account` | `/chef/wallet` |

Sidebar items that linked to `#` (unimplemented) are either removed or become future view templates. Users can also access any functionality via the Agent Bar.

---

*Previous: [04-AGENT-ARCHITECTURE.md](./04-AGENT-ARCHITECTURE.md) | Next: [06-ONCHAIN-INTEGRATION.md](./06-ONCHAIN-INTEGRATION.md)*
