# RMINT Admin Screens -- Wireframes & Figma Make Prompts

> **Screens covered**: 22 built admin screens across restaurant portfolio, onboarding wizard, and restaurant hub detail pages.
> **Note**: Many restaurant hub detail screens are placeholder/skeleton layouts that will be fleshed out. Wireframes reflect the current implemented state.

---

## Global Admin Shell

Admin screens use the God Mode sidebar (264px, role switcher at top) with the same header bar as all roles. See `docs/INVESTOR_WIREFRAMES.md` for the shared shell template -- only the sidebar nav items differ.

```
+==================+===========================================+
| SIDEBAR (264px)  | HEADER BAR (h-56px, sticky)               |
| RMINT ADMIN ▾    | [☰ Toggle] [🌙 Theme] | Breadcrumb > Path |
| (role switcher)  |===========================================|
| ──────────────── |                                           |
| ▸ Dashboard      |  CONTENT AREA                             |
|                  |  (screen-specific content)                |
| RESTAURANTS      |                                           |
| ▸ Restaurant     |                                           |
|   Portfolio      |                                           |
| ▸ Onboard New    |                                           |
|   Restaurant     |                                           |
|                  |                                           |
| USERS&COMPLIANCE |                                           |
| ▸ Investor Mgmt  |                                           |
| ▸ Personnel Mgmt |                                           |
| ▸ KYC Review     |                                           |
| ▸ Global Compl.  |                                           |
|                  |                                           |
| RMUSD STABLECOIN |                                           |
| ▸ RMUSD Overview |                                           |
| ▸ Collateral     |                                           |
| ▸ Price Oracles  |                                           |
| ▸ Stability Mod. |                                           |
| ▸ RMUSD Staking  |                                           |
|                  |                                           |
| INDEX FUNDS      |                                           |
| ▸ RMIX Mgmt      |                                           |
| ▸ RMDX Mgmt      |                                           |
|                  |                                           |
| SYSTEM           |                                           |
| ▸ Platform Set.  |                                           |
| ▸ Audit Logs     |                                           |
| ▸ My Profile     |                                           |
| ──────────────── |                                           |
| [Logout]         |                                           |
+==================+===========================================+
```

---

## Screen 1: Restaurant Portfolio

**Route**: `/admin/restaurants/portfolio`
**Content**: Full width with container padding

### ASCII Wireframe

```
CONTENT AREA
┌─────────────────────────────────────────────────────────────────┐
│                                                                  │
│  🍴 Restaurant Portfolio              [+ Onboard New Restaurant] │
│                                                                  │
│  ┌────────────────────────────────────────────────────────────┐  │
│  │ FILTERS CARD                                               │  │
│  │  [🔍 Search restaurants...          ]                      │  │
│  │  [Status: All Statuses ▾]  [Health: All Health Scores ▾]  │  │
│  └────────────────────────────────────────────────────────────┘  │
│                                                                  │
│  ┌────────────────────────────────────────────────────────────┐  │
│  │ TABLE                                                      │  │
│  │ ┌────────────┬────────┬────────┬───────┬─────────┬──────┐ │  │
│  │ │ RESTAURANT │ RMOT   │ STATUS │ AI    │ TOTAL   │ACT.  │ │  │
│  │ │ NAME       │ SYMBOL │        │ SCORE │ RAISED  │      │ │  │
│  │ ├────────────┼────────┼────────┼───────┼─────────┼──────┤ │  │
│  │ │ 🟠 Sunset  │ SNG    │[●Actv] │ 82    │$325k/   │[Mng ]│ │  │
│  │ │   Grill    │        │        │(Good) │ $500k   │[Hub ]│ │  │
│  │ │ Fusion     │        │        │       │ ████░░  │      │ │  │
│  │ ├────────────┼────────┼────────┼───────┼─────────┼──────┤ │  │
│  │ │ 🔵 Pasta   │ PPL    │[○Fund] │ 68    │$120k/   │[Mng ]│ │  │
│  │ │   Palace   │        │        │(Fair) │ $300k   │[Hub ]│ │  │
│  │ │ Italian    │        │        │       │ ███░░░  │      │ │  │
│  │ ├────────────┼────────┼────────┼───────┼─────────┼──────┤ │  │
│  │ │ 🟢 Sakura  │ SKR    │[◇Setp] │ N/A   │  --     │[Mng ]│ │  │
│  │ │   Garden   │        │        │       │         │[Hub ]│ │  │
│  │ │ Japanese   │        │        │       │         │      │ │  │
│  │ └────────────┴────────┴────────┴───────┴─────────┴──────┘ │  │
│  │                                                            │  │
│  │  Showing 1-3 of 3 restaurants    [◀ Prev] [1] [Next ▶]   │  │
│  └────────────────────────────────────────────────────────────┘  │
│                                                                  │
└─────────────────────────────────────────────────────────────────┘
```

### Figma Make Prompt

> Design a restaurant portfolio management dashboard. Header row with a utensils icon + "Restaurant Portfolio" title on the left, and an "Onboard New Restaurant" primary button with plus-circle icon on the right.
>
> Below: a filters card with a search input (search icon left), a "Status" dropdown (All Statuses, Active, Funding, Setup), and an "AI Health Score" dropdown (All, Good 80+, Fair 60-79, Poor <60).
>
> Main content: a data table with 6 columns -- Restaurant Name (colored icon + name + cuisine subtitle), RMOT Symbol, Status (colored dot badge: green Active, blue Funding, gray Setup), AI Health Score (number + label or N/A), Total Raised (amount/goal + progress bar), Actions ("Manage Hub" button). Table rows alternate with subtle hover states.
>
> Footer: pagination showing "Showing X to Y of Z restaurants" with Previous/Next buttons and page numbers.
>
> Style: Admin dashboard, Plus Jakarta Sans, clean data table with progress bars, colored status badges, fintech-dark theme.

---

## Screens 2-4: Onboarding Wizard (3 Steps)

### Screen 2: Step 1 -- Tokenization Form

**Route**: `/admin/restaurants/onboard/step1`
**Content max-width**: 1024px (max-w-5xl), centered

```
CONTENT AREA
┌─────────────────────────────────────────────────────────────────┐
│                      max-w: 1024px                              │
│                                                                  │
│  Restaurant Tokenization & Initial Sale Setup                    │
│  Draft                                   ◄─ subtitle            │
│  Complete all fields to set up...         ◄─ description         │
│                                                                  │
│  ┌────────────────────────────────────────────────────────────┐  │
│  │ CARD 1: Restaurant & Token Core Details                    │  │
│  │                                                            │  │
│  │  Legal Entity Name *                                       │  │
│  │  [______________________________________]                  │  │
│  │                                                            │  │
│  │  Display Name *                                            │  │
│  │  [______________________________________]                  │  │
│  │                                                            │  │
│  │  ┌──────────────┐ ┌──────────────┐ ┌──────────────┐      │  │
│  │  │ Zip Code *   │ │ Seq. No      │ │ On-Chain ID  │      │  │
│  │  │ [________]   │ │ [readonly]   │ │ [readonly]   │      │  │
│  │  └──────────────┘ └──────────────┘ └──────────────┘      │  │
│  │                                                            │  │
│  │  Total RMOT Supply *                                       │  │
│  │  [1,000,000______________________]   ◄─ numeric + commas  │  │
│  │                                                            │  │
│  │  RMOT Symbol *                                             │  │
│  │  [RMOT-___________________________]                        │  │
│  └────────────────────────────────────────────────────────────┘  │
│                                                                  │
│  ┌────────────────────────────────────────────────────────────┐  │
│  │ CARD 2: Treasury Safe Setup                                │  │
│  │                                                            │  │
│  │  Treasury Safe Address *                                   │  │
│  │  [0x_________________________________]                     │  │
│  │                                                            │  │
│  │  Operator Safe Address *                                   │  │
│  │  [0x_________________________________]                     │  │
│  │                                                            │  │
│  │  Restaurant Legal Entity Address *                         │  │
│  │  [0x_________________________________]                     │  │
│  └────────────────────────────────────────────────────────────┘  │
│                                                                  │
│  ┌────────────────────────────────────────────────────────────┐  │
│  │ CARD 3: Initial Token Sale Configuration                   │  │
│  │                                                            │  │
│  │  Initial Price (USD) *                                     │  │
│  │  [$ ___________________]            ◄─ numeric + $ prefix  │  │
│  │                                                            │  │
│  │  Tokens for Sale *                                         │  │
│  │  [___________________]              ◄─ numeric + commas    │  │
│  │                                                            │  │
│  │  ┌─────────────────────┐ ┌─────────────────────┐         │  │
│  │  │ Sale Start Date *   │ │ Sale End Date *     │         │  │
│  │  │ [📅 Pick a date]    │ │ [📅 Pick a date]    │         │  │
│  │  └─────────────────────┘ └─────────────────────┘         │  │
│  │                                                            │  │
│  │  ┌─────────────────────┐ ┌─────────────────────┐         │  │
│  │  │ Min Investment *    │ │ Max Investment *    │         │  │
│  │  │ [$ ____________]    │ │ [$ ____________]    │         │  │
│  │  └─────────────────────┘ └─────────────────────┘         │  │
│  │                                                            │  │
│  │  Funds Recipient Wallet *                                  │  │
│  │  [0x_________________________________]                     │  │
│  │                                                            │  │
│  │  Whitelisting *                                            │  │
│  │  [Required (Global KYC List) ▾]                            │  │
│  └────────────────────────────────────────────────────────────┘  │
│                                                                  │
│  [Save as Draft]                     [Proceed to Review →]      │
│  (outline)                            (primary)                  │
│                                                                  │
└─────────────────────────────────────────────────────────────────┘
```

### Figma Make Prompt

> Design a multi-section tokenization wizard form at 1024px max-width. Page title "Restaurant Tokenization & Initial Sale Setup" with "Draft" subtitle and description.
>
> **Card 1 -- Restaurant & Token Core Details**: Legal Entity Name (text, full width), Display Name (text, full width), 3-column grid (Zip Code, Seq. No readonly, On-Chain ID readonly), Total RMOT Supply (numeric with comma formatting), RMOT Symbol (text).
>
> **Card 2 -- Treasury Safe Setup**: Three wallet address inputs: Treasury Safe Address, Operator Safe Address, Restaurant Legal Entity Address. All monospace, full width.
>
> **Card 3 -- Initial Token Sale Configuration**: Initial Price USD ($ prefix numeric), Tokens for Sale (numeric with commas), 2-column grid (Sale Start Date picker, Sale End Date picker), 2-column grid (Min Investment $, Max Investment $), Funds Recipient Wallet (address input), Whitelisting (dropdown: Required/Not Required/Custom).
>
> Footer: "Save as Draft" outline button on left, "Proceed to Review" primary button with right-arrow icon on right.
>
> Style: Admin form wizard, clean card sections, Plus Jakarta Sans, date pickers with calendar icon, numeric inputs with formatting.

---

### Screen 3: Step 2 -- Review & Confirm

**Route**: `/admin/restaurants/onboard/step2`
**Content max-width**: 1024px (max-w-5xl)

```
CONTENT AREA
┌─────────────────────────────────────────────────────────────────┐
│                      max-w: 1024px                              │
│                                                                  │
│  Review & confirm restaurant tokenization setup                  │
│  Review Draft                                                    │
│  Please review all details carefully before deploying...         │
│                                                                  │
│  ┌────────────────────────────────────────────────────────────┐  │
│  │ Section 1: Restaurant & RMOT core details         [Edit]  │  │
│  │                                                            │  │
│  │  ┌─────────────────────┐  ┌─────────────────────┐        │  │
│  │  │ Legal Entity Name   │  │ Display Name        │        │  │
│  │  │ RMINT #3 LLC        │  │ Sunset Grill        │        │  │
│  │  ├─────────────────────┤  ├─────────────────────┤        │  │
│  │  │ Zip Code            │  │ On-Chain ID         │        │  │
│  │  │ 10001               │  │ 0x1234...           │        │  │
│  │  ├─────────────────────┤  ├─────────────────────┤        │  │
│  │  │ Total RMOT Supply   │  │ RMOT Symbol         │        │  │
│  │  │ 1,000,000           │  │ RMOT-SNG            │        │  │
│  │  └─────────────────────┘  └─────────────────────┘        │  │
│  └────────────────────────────────────────────────────────────┘  │
│                                                                  │
│  ┌────────────────────────────────────────────────────────────┐  │
│  │ Section 2: Restaurant treasury safe               [Edit]  │  │
│  │                                                            │  │
│  │  ┌─────────────────────┐  ┌─────────────────────┐        │  │
│  │  │ Min Signatures      │  │ Treasury Safe       │        │  │
│  │  │ 2                   │  │ 0xTreasury... (mono)│        │  │
│  │  ├─────────────────────┤  ├─────────────────────┤        │  │
│  │  │ Operator Safe       │  │ Legal Entity        │        │  │
│  │  │ 0xOperator... (mono)│  │ 0xLegal... (mono)   │        │  │
│  │  └─────────────────────┘  └─────────────────────┘        │  │
│  └────────────────────────────────────────────────────────────┘  │
│                                                                  │
│  ┌────────────────────────────────────────────────────────────┐  │
│  │ Section 3: Token sale configuration               [Edit]  │  │
│  │                                                            │  │
│  │  ┌─────────────────────┐  ┌─────────────────────┐        │  │
│  │  │ Initial Price/RMOT  │  │ RMOTs For Sale      │        │  │
│  │  │ $1.00               │  │ 500,000             │        │  │
│  │  ├─────────────────────┤  ├─────────────────────┤        │  │
│  │  │ Sale Period         │  │ Investment Range    │        │  │
│  │  │ Mar 1 - Jun 30 2025 │  │ $100 - $50,000     │        │  │
│  │  ├─────────────────────┤  ├─────────────────────┤        │  │
│  │  │ Funds Recipient     │  │ Whitelisting        │        │  │
│  │  │ 0xRecip... (mono)   │  │ Required (KYC)     │        │  │
│  │  └─────────────────────┘  └─────────────────────┘        │  │
│  └────────────────────────────────────────────────────────────┘  │
│                                                                  │
│  ┌────────────────────────────────────────────────────────────┐  │
│  │ Confirmation & deployment                                  │  │
│  │                                                            │  │
│  │  [✓] I confirm restaurant details are accurate             │  │
│  │  [✓] I understand token supply & safe config are final     │  │
│  │  [✓] I confirm token sale parameters comply with regs      │  │
│  │                                                            │  │
│  │  ┌──────────────────────────────────────────────────┐     │  │
│  │  │ ℹ Deployment will perform:                       │     │  │
│  │  │ · Deploy RMOT ERC-20 contract on Polygon         │     │  │
│  │  │ · Configure treasury safe                        │     │  │
│  │  │ · Create initial token sale                      │     │  │
│  │  └──────────────────────────────────────────────────┘     │  │
│  └────────────────────────────────────────────────────────────┘  │
│                                                                  │
│  [← Back to Edit Form]          [✓ Deploy Restaurant Token.]    │
│  (outline)                       (primary, disabled until all    │
│                                   checkboxes checked)            │
│                                                                  │
└─────────────────────────────────────────────────────────────────┘
```

### Figma Make Prompt

> Design a deployment review page at 1024px max-width. Title "Review & confirm restaurant tokenization setup" with "Review Draft" subtitle.
>
> Three review cards each with a card title and "Edit" link on the right. Card content is a 2-column grid of label-value pairs: Section 1 shows restaurant & token details, Section 2 shows treasury safe addresses (monospace), Section 3 shows token sale parameters.
>
> Below: a "Confirmation & deployment" card with 3 checkboxes for legal confirmations, plus an info box listing what deployment will do (deploy contract, configure safe, create sale).
>
> Footer: "Back to Edit Form" outline button with left-arrow, "Deploy Restaurant Tokenization" primary button with check-circle icon (disabled until all checkboxes are checked).
>
> Style: Admin review page, 2-column data grid with muted labels, monospace for wallet addresses, Plus Jakarta Sans.

---

### Screen 4: Step 3 -- Deployment Success

**Route**: `/admin/restaurants/onboard/step3`
**Content max-width**: 1024px (max-w-5xl)

```
CONTENT AREA
┌─────────────────────────────────────────────────────────────────┐
│                      max-w: 1024px                              │
│                                                                  │
│                    (✓) large green circle                        │
│        RESTAURANT TOKENIZATION COMPLETED                        │
│   "Your restaurant has been successfully tokenized..."          │
│                                                                  │
│  ┌────────────────────────────────────────────────────────────┐  │
│  │ CARD (green border): Restaurant Details + Deployment Info  │  │
│  │                                                            │  │
│  │  ┌─────────────────────┐  ┌─────────────────────┐        │  │
│  │  │ Restaurant Name     │  │ Deployment Date     │        │  │
│  │  │ Sunset Grill        │  │ Feb 17, 2025 14:30  │        │  │
│  │  ├─────────────────────┤  ├─────────────────────┤        │  │
│  │  │ Restaurant ID       │  │ Deployment Tx       │        │  │
│  │  │ rest_001            │  │ 0xabc...def [↗]     │        │  │
│  │  └─────────────────────┘  └─────────────────────┘        │  │
│  └────────────────────────────────────────────────────────────┘  │
│                                                                  │
│  Deployed Contracts & Resources                                  │
│  ┌────────────────────────┐  ┌────────────────────────┐        │
│  │ RMOT Token Contract    │  │ Treasury Safe          │        │
│  │ 0xToken...abc [↗]     │  │ 0xSafe...def [↗]      │        │
│  │ [View Token Details]   │  │ [Manage Safe]          │        │
│  └────────────────────────┘  └────────────────────────┘        │
│  ┌─────────────────────────────────────────────────────┐       │
│  │ Initial Token Sale                                  │       │
│  │ Sale ID: sale_001                                   │       │
│  │ [View Sale Details]        [Manage Token Sale]      │       │
│  └─────────────────────────────────────────────────────┘       │
│                                                                  │
│  [View All Restaurants]              [Go to Restaurant Hub →]   │
│  (outline)                            (primary)                  │
│                                                                  │
└─────────────────────────────────────────────────────────────────┘
```

### Figma Make Prompt

> Design a deployment success page at 1024px max-width. Centered header: large green CheckCircle icon (64px) in a green-tinted circle, "RESTAURANT TOKENIZATION COMPLETED" in green bold text, description below.
>
> A green-bordered card showing Restaurant Details (Name, ID on left) and Deployment Information (Date/Time, Transaction hash with external link icon on right) in a 2x2 grid.
>
> "Deployed Contracts & Resources" section: 2-column grid with "RMOT Token Contract" card (address + external link + "View Token Details" outline button) and "Treasury Safe" card (address + external link + "Manage Safe" outline button). Below: full-width "Initial Token Sale" card with Sale ID and two buttons: "View Sale Details" outline and "Manage Token Sale" primary.
>
> Footer: "View All Restaurants" outline button and "Go to Restaurant Hub" primary button with right-arrow.
>
> Style: Success celebration page, green accent theme, contract addresses in monospace, external link icons, Plus Jakarta Sans.

---

## Screens 5-22: Restaurant Hub Detail Pages

These screens are accessed from the Restaurant Hub sidebar (when a restaurant is selected). Most are placeholder/skeleton layouts with icon-titled cards in grid layouts.

### Screen 5: Lifecycle Overview

**Route**: `/admin/restaurants/:id/overview`

```
CONTENT AREA (placeholder)
┌──────────────────────────────────┐
│  Restaurant Overview Page        │
│  Restaurant ID: {restaurantId}   │
│                                  │
│  (SmartContractLifecycleCard)    │
└──────────────────────────────────┘
```

### Figma Make Prompt

> Design a restaurant lifecycle overview placeholder page. Simple heading "Restaurant Overview Page" with restaurant ID displayed. Note area for SmartContractLifecycleCard component. Minimal placeholder layout.

---

### Screen 6: RMOT Settings

**Route**: `/admin/restaurants/:id/rmot-settings`
**Uses**: `<RMOTContract />` component

### Figma Make Prompt

> Design an RMOT token contract settings page. Shows contract details for a restaurant's RMOT token on Polygon network. Include: contract address display, token parameters (name, symbol, supply, decimals), and management actions.

---

### Screen 7: Treasury Safe Management

**Route**: `/admin/restaurants/:id/treasury-safe`
**Content max-width**: 1024px (max-w-5xl)

```
CONTENT AREA
┌─────────────────────────────────────────────────────────────────┐
│                      max-w: 1024px                              │
│                                                                  │
│  Treasury Safe Overview                                          │
│  Manage treasury settings and allocations for {restaurantName}   │
│  Safe: 0xSafe...abc [Copy] [↗]      [● Safe Name] ◄─ badge    │
│                                                                  │
│  ┌────────────────────────────────────────────────────────────┐  │
│  │ CARD: Token Balances                                       │  │
│  │                                                            │  │
│  │  ┌────────────┐  ┌────────────┐  ┌────────────┐          │  │
│  │  │ 🪙 RMOT-SNG│  │ 💵 RMUSD   │  │ 🔷 MATIC   │          │  │
│  │  │ 500,000    │  │ 10,000     │  │ 50.5       │          │  │
│  │  │ Governance │  │ Stablecoin │  │ Native Gas │          │  │
│  │  └────────────┘  └────────────┘  └────────────┘          │  │
│  └────────────────────────────────────────────────────────────┘  │
│                                                                  │
│  ┌────────────────────────────────────────────────────────────┐  │
│  │ CARD: RMOT-SNG Allocation Proposals                        │  │
│  │                                                            │  │
│  │  [📤 Transfer Tokens] [👛 Manage Wallets] [📋 Allocations]│  │
│  │                                                            │  │
│  │  Transfer Tokens tab:                                      │  │
│  │  ┌──────────────────────────────────────────────────┐     │  │
│  │  │ ⚠ Proposals require multi-sig approval           │     │  │
│  │  └──────────────────────────────────────────────────┘     │  │
│  │                                                            │  │
│  │  Recipient Address *                                       │  │
│  │  [0x_________________________________]                     │  │
│  │                                                            │  │
│  │  Amount *                                                  │  │
│  │  [_______________________]                                 │  │
│  │                                                            │  │
│  │  Notes                                                     │  │
│  │  [_______________________]                                 │  │
│  │  [_______________________]                                 │  │
│  │                                                            │  │
│  │  [Create & Sign Proposal]                                  │  │
│  └────────────────────────────────────────────────────────────┘  │
│                                                                  │
│  ┌────────────────────────────────────────────────────────────┐  │
│  │ CARD: Pending Proposals                                    │  │
│  │                                                            │  │
│  │  ┌──────────────────────────────────────────────────┐     │  │
│  │  │ 🟡 Token Transfer Proposal                       │     │  │
│  │  │ SafeTxHash: 0xabc...def                          │     │  │
│  │  │ To: 0xRecip...     Amount: 50,000  Value: $50k  │     │  │
│  │  │ Signatures: 1/2                                  │     │  │
│  │  │ [View] [Sign] [Reject]                           │     │  │
│  │  └──────────────────────────────────────────────────┘     │  │
│  │  ┌──────────────────────────────────────────────────┐     │  │
│  │  │ 🟢 Add New Owner Proposal                        │     │  │
│  │  │ SafeTxHash: 0xdef...ghi                          │     │  │
│  │  │ New Threshold: 3    Status: Ready                │     │  │
│  │  │ [View] [Execute]                                 │     │  │
│  │  └──────────────────────────────────────────────────┘     │  │
│  └────────────────────────────────────────────────────────────┘  │
│                                                                  │
└─────────────────────────────────────────────────────────────────┘
```

### Figma Make Prompt

> Design a treasury safe management page at 1024px max-width. Header: "Treasury Safe Overview" with description, safe address (truncated + copy + external link buttons), and a green badge with safe name.
>
> **Token Balances Card**: 3-column grid of token balance cards. Each shows: token icon, symbol (RMOT-SNG, RMUSD, MATIC), balance amount, and token type label (Governance, Stablecoin, Native Gas).
>
> **Allocation Proposals Card**: 3-tab navigation (Transfer Tokens with send icon, Manage Wallets with wallet icon, Current Allocations with list icon). Transfer tab shows: warning alert about multi-sig, Recipient Address input, Amount input, Notes textarea, "Create & Sign Proposal" primary button.
>
> **Pending Proposals Card**: List of proposal items. Each has a colored left border (amber for transfers, green for owner changes), title, SafeTxHash in monospace, detail grid (To/Amount/Value or New Threshold/Status), signature progress (1/2), and action buttons (View outline, Sign primary, Reject destructive, or Execute primary).
>
> Style: Admin treasury management, multi-sig workflow indicators, amber/green proposal colors, monospace for hashes/addresses.

---

### Screens 8-18: Skeleton/Placeholder Hub Pages

These screens follow a consistent **icon-titled cards in 2-column grid** pattern:

```
CONTENT AREA (standard pattern)
┌─────────────────────────────────────────────────────────┐
│                                                          │
│  {Page Title}                           ◄─ h1 bold      │
│  {Description with restaurantId}                         │
│                                                          │
│  ┌──────────────────────┐  ┌──────────────────────┐    │
│  │ 📊 {Card 1 Title}    │  │ 📈 {Card 2 Title}    │    │
│  │                       │  │                       │    │
│  │  (placeholder         │  │  (placeholder         │    │
│  │   content area)       │  │   content area)       │    │
│  │                       │  │                       │    │
│  └──────────────────────┘  └──────────────────────┘    │
│  ┌─────────────────────────────────────────────────┐    │
│  │ 📋 {Card 3 Title} (full width / span-2)         │    │
│  │                                                  │    │
│  │  (placeholder content area)                      │    │
│  │                                                  │    │
│  └─────────────────────────────────────────────────┘    │
│                                                          │
└─────────────────────────────────────────────────────────┘
```

Here are all the placeholder screens with their specific card titles and icons:

| # | Route | Title | Card 1 | Card 2 | Card 3 (span-2) |
|---|-------|-------|--------|--------|-----------------|
| 8 | `:id/treasury-allocations` | Treasury Allocations | *(placeholder text only)* | -- | -- |
| 9 | `:id/token-sales` | Token Sales | *(placeholder text only)* | -- | -- |
| 10 | `:id/token-sales/:addr/manage` | Token Sale Management | *(placeholder text only)* | -- | -- |
| 11 | `:id/chef-vesting` | Chef Vesting | 👤 Vesting Status | ⏰ Next Vesting Event | 📅 Vesting Schedule |
| 12 | `:id/payouts` | Payouts & Financials | 💵 Recent Payouts | 📊 Financial Overview | ↕️ Transaction History |
| 13 | `:id/financials-payouts` | Financials & Payouts | *(placeholder text only)* | -- | -- |
| 14 | `:id/ai-performance` | AI Performance | 🧠 AI Model Performance | 📈 Prediction Accuracy | 📊 Trend Analysis + 📊 AI Health Scores |
| 15 | `:id/ai-performance-view` | AI Performance View | *(placeholder text only)* | -- | -- |
| 16 | `:id/analytics` | Analytics & Reports | 📊 Token Performance (Bar chart) | 📈 Investor Growth (Line chart) | 🥧 Token Distribution (Pie chart) + 📥 Reports (with Generate button) |
| 17 | `:id/compliance` | Compliance (Local) | ✅ Compliance Status (green) | ⚠️ Pending Requirements (amber) | 📄 Compliance Documentation |
| 18 | `:id/compliance-settings` | Compliance & Settings | *(placeholder text only)* | -- | -- |

### Figma Make Prompt (Generic for all placeholder pages)

> Design a restaurant management sub-page with a 2-column card grid layout. Page title "{Title}" as h1 bold, description mentioning restaurant ID.
>
> Cards in a 2-column responsive grid: each card has a shadcn Card component with a CardHeader containing an icon (lucide-react) + title, and a CardContent area with placeholder content. Some pages have a 3rd card spanning both columns.
>
> For the Analytics page specifically: each card should have a chart placeholder area (bar chart, line chart, pie chart SVG placeholders), and the Reports card should have a "Generate Report" button in the header.
>
> Style: Admin dashboard sub-page, icon-titled cards, 2-col grid (gap-16px), placeholder content areas, Plus Jakarta Sans.

---

### Screens 19-20: Restaurant Settings

**Route**: `/admin/restaurants/:id/restaurant-settings`

```
CONTENT AREA
┌─────────────────────────────────────────────────────────┐
│                                                          │
│  Restaurant Settings                                     │
│  Manage settings for restaurant ID: {restaurantId}       │
│                                                          │
│  ┌──────────────────────────────────────────────────┐   │
│  │ 🏢 Restaurant Profile                            │   │
│  │  (placeholder content)                            │   │
│  └──────────────────────────────────────────────────┘   │
│                                                          │
│  ┌──────────────────────┐  ┌──────────────────────┐    │
│  │ 🖼 Media & Branding   │  │ 📍 Location Details   │    │
│  │ (placeholder)         │  │ (placeholder)         │    │
│  └──────────────────────┘  └──────────────────────┘    │
│                                                          │
│  ┌──────────────────────────────────────────────────┐   │
│  │ 👤 Access Management                             │   │
│  │  (placeholder content)                            │   │
│  └──────────────────────────────────────────────────┘   │
│                                                          │
└─────────────────────────────────────────────────────────┘
```

### Figma Make Prompt

> Design a restaurant settings page. Title "Restaurant Settings" + description. Full-width "Restaurant Profile" card with building icon at top. Below: 2-column grid with "Media & Branding" card (image icon) and "Location Details" card (map-pin icon). Full-width "Access Management" card (user-cog icon) at bottom. All cards have placeholder content areas.

---

### Screen 21: Safe Contract (Same as Treasury Safe)

**Route**: `/admin/restaurants/:id/safe-contract`

Renders the identical `<SAFEContract />` component as Screen 7. Reference that wireframe.

---

That covers all 22 built admin screens.
