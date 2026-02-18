# RMINT Investor Screens -- Wireframes & Figma Make Prompts

> **Purpose**: ASCII wireframes and AI-ready text prompts for each built Investor screen. Use these to recreate screens in Figma Make or any AI design tool.
>
> **Screens covered**: 10 substantive screens (excludes `/investor/profile` redirect and `/investor/invest/:offeringId` empty page)

---

## Global Page Shell

Every investor screen renders inside this layout shell (from `src/components/layout/layout-client.tsx`). The sidebar and header are **constant** -- only the content area changes per screen.

```
+================================================================+
|                    max-width: 1280px                           |
+==================+===========================================+
| SIDEBAR (264px)  | HEADER BAR (h-56px, sticky)               |
|                  | [☰ Toggle] [🌙 Theme] | Breadcrumb > Path |
| ┌──────────────┐ |===========================================|
| │RMINT INVESTOR│ |                                           |
| │              │ |  CONTENT AREA                             |
| │Current Port: │ |  padding: 24px horizontal, 24px vertical  |
| │Main Portfolio│ |                                           |
| │   [Switch]   │ |  (each screen's content goes here)       |
| ├──────────────┤ |                                           |
| │▸ Portfolio   │ |                                           |
| │  Dashboard   │ |                                           |
| │              │ |                                           |
| │INVESTMENTS   │ |                                           |
| │▸ Opportunit. │ |                                           |
| │▸ My Portfolio│ |                                           |
| │▸ Returns     │ |                                           |
| │              │ |                                           |
| │FINANCIALS    │ |                                           |
| │▸ Tx History  │ |                                           |
| │▸ Dividends   │ |                                           |
| │▸ Tax Docs    │ |                                           |
| │              │ |                                           |
| │ANALYTICS     │ |                                           |
| │▸ Market      │ |                                           |
| │▸ Portfolio   │ |                                           |
| │              │ |                                           |
| │MY ACCOUNT    │ |                                           |
| │▾ Profile&KYC │ |                                           |
| │  · Details   │ |                                           |
| │  · KYC       │ |                                           |
| │  · Bank Xfer │ |                                           |
| │▾ On-Chain    │ |                                           |
| │  Wallet      │ |                                           |
| │  · Smart Acc │ |                                           |
| │  · Signers   │ |                                           |
| │  · Personal  │ |                                           |
| │              │ |                                           |
| │GENERAL       │ |                                           |
| │▸ Switch Port.│ |                                           |
| │▸ Settings    │ |                                           |
| ├──────────────┤ |                                           |
| │  [Logout]    │ |                                           |
| └──────────────┘ |                                           |
+==================+===========================================+
```

**Figma Make -- Global Shell Prompt**:

> Design a web application shell at 1280px wide, full viewport height. Left side: a 264px wide sidebar with dark card background, top branding "RMINT INVESTOR" in bold, a portfolio context selector card, then vertically stacked navigation sections (INVESTMENTS, FINANCIALS, ANALYTICS, MY ACCOUNT with expandable sub-items, GENERAL) using Plus Jakarta Sans font. Each nav item has a lucide icon and label. Bottom of sidebar: a ghost-style Logout button with border. Right side: a sticky 56px header bar with hamburger toggle, theme toggle, and breadcrumb trail. Below the header: scrollable content area with 24px padding. Use a modern fintech dark theme with muted borders. Font: Plus Jakarta Sans.

---

## Screen 1: Browse Investment Opportunities

**Route**: `/investor/browse`
**Content max-width**: 650px, centered

### ASCII Wireframe

```
CONTENT AREA (inside shell above)
┌─────────────────────────────────────────────────────────┐
│                    max-w: 650px, centered                │
│                                                          │
│  ┌────────────────────────────────────────────────────┐  │
│  │ TOKEN HEADER BAR                                   │  │
│  │ [🪙 0x123...abc] [Copy]          [⛓️ Polygon]     │  │
│  └────────────────────────────────────────────────────┘  │
│                                                          │
│  ┌────────────────────────────────────────────────────┐  │
│  │ ORNATE INVESTMENT CARD (aspect 353:217)            │  │
│  │ ┌────────────────────────────────────────────────┐ │  │
│  │ │  (decorative SVG bg + paper texture overlay)   │ │  │
│  │ │                                                │ │  │
│  │ │       Total Investment Received                │ │  │
│  │ │            $325,000                            │ │  │
│  │ │    +4 investors bought last week               │ │  │
│  │ │                                                │ │  │
│  │ │     [  Equity  ]    [ Debt ]                   │ │  │
│  │ └────────────────────────────────────────────────┘ │  │
│  └────────────────────────────────────────────────────┘  │
│                                                          │
│  ┌────────────────────────────────────────────────────┐  │
│  │ DIGITAL ASSET CARD                                 │  │
│  │ [Digital Asset] [Co-owners] [Docs]  ◄─ tab nav    │  │
│  │ ┌────────────────────────────────────────────────┐ │  │
│  │ │ (●) RMINT #3 LLC                              │ │  │
│  │ │     Contemporary fusion restaurant             │ │  │
│  │ │                                                │ │  │
│  │ │  ┌──────────┐  ┌──────────┐                   │ │  │
│  │ │  │ Raising  │  │ Raised   │                   │ │  │
│  │ │  │  $500k   │  │  $325k   │                   │ │  │
│  │ │  └──────────┘  └──────────┘                   │ │  │
│  │ │  ┌──────────┐  ┌──────────┐                   │ │  │
│  │ │  │Investors │  │Days Left │                   │ │  │
│  │ │  │    48    │  │    27    │                   │ │  │
│  │ │  └──────────┘  └──────────┘                   │ │  │
│  │ └────────────────────────────────────────────────┘ │  │
│  └────────────────────────────────────────────────────┘  │
│                                                          │
│  ┌────────────────────────────────────────────────────┐  │
│  │ TOKEN METRICS CARD                                 │  │
│  │ [Utility] [Tokenomics] [Docs]     ◄─ tab nav      │  │
│  │ ┌────────────────────────────────────────────────┐ │  │
│  │ │  ┌──────────┐  ┌──────────┐                   │ │  │
│  │ │  │  Own     │  │  Yield   │                   │ │  │
│  │ │  │  100%    │  │   12%    │                   │ │  │
│  │ │  └──────────┘  └──────────┘                   │ │  │
│  │ │  ┌──────────┐  ┌──────────┐                   │ │  │
│  │ │  │Leverage  │  │ Growth   │                   │ │  │
│  │ │  │   50%    │  │   20%    │                   │ │  │
│  │ │  └──────────┘  └──────────┘                   │ │  │
│  │ └────────────────────────────────────────────────┘ │  │
│  └────────────────────────────────────────────────────┘  │
│                                                          │
│  ┌────────────────────────────────────────────────────┐  │
│  │ SIGNUP CONTAINER                                   │  │
│  │         [  Invest  ]    [ Know More ]              │  │
│  └────────────────────────────────────────────────────┘  │
│                                                          │
│  ┌────────────────────────────────────────────────────┐  │
│  │ FINANCIAL PROJECTION CARD                          │  │
│  │ [Financial Projection]            ◄─ single tab    │  │
│  │ ┌────────────────────────────────────────────────┐ │  │
│  │ │ (●) AI Health Score                            │ │  │
│  │ │     82/100                                     │ │  │
│  │ │                                                │ │  │
│  │ │  ┌────────────────┐  ┌────────────────┐       │ │  │
│  │ │  │ 11.2%/yr       │  │ Q2 2027        │       │ │  │
│  │ │  │ Projected ROI  │  │ Break Even Pt  │       │ │  │
│  │ │  └────────────────┘  └────────────────┘       │ │  │
│  │ │                                                │ │  │
│  │ │  Key KPIs                                      │ │  │
│  │ │  [Revenue Growth] [Profit Margin]  ◄─ badges   │ │  │
│  │ │                                                │ │  │
│  │ │           [ Analyze ]                          │ │  │
│  │ └────────────────────────────────────────────────┘ │  │
│  └────────────────────────────────────────────────────┘  │
│                                                          │
│  ┌────────────────────────────────────────────────────┐  │
│  │ PROCEED TO INVEST                                  │  │
│  │           [ Proceed to Invest ]                    │  │
│  └────────────────────────────────────────────────────┘  │
│                                                          │
└─────────────────────────────────────────────────────────┘
```

### Figma Make Prompt

> Design an investment offering detail page for a restaurant tokenization platform, centered at 650px max-width. The page is a vertical scroll of stacked card components with 24px gaps between each:
>
> 1. **Token Header Bar**: A horizontal bar with card background, left side shows a coin icon + truncated contract address "0x123...abc" with a copy button, right side shows a chain icon + "Polygon" network name. Height ~48px.
>
> 2. **Ornate Investment Card**: An elegant card with 353:217 aspect ratio, featuring a decorative SVG background with paper texture overlay. Centered content: "Total Investment Received" as muted label, "$325,000" as large bold heading, "+4 investors bought last week" as muted subtitle, then two side-by-side buttons "Equity" (primary filled) and "Debt" (secondary). Buttons are 180px wide, 48px tall.
>
> 3. **Digital Asset Card**: Card with 3-tab navigation (Digital Asset / Co-owners / Docs). Active tab content shows: restaurant avatar (64px circle) + name "RMINT #3 LLC" + description, then a 2x2 grid of stat cards on muted background: Raising $500k, Raised $325k, Investors 48, Days Left 27. Each stat has a primary-colored value and muted label.
>
> 4. **Token Metrics Card**: Card with 3-tab navigation (Utility / Tokenomics / Docs). Active tab shows a 2x2 grid: Own 100%, Yield 12%, Leverage 50%, Growth 20%. Same stat card styling as above.
>
> 5. **Signup CTA**: Simple card with two centered buttons: "Invest" (primary) and "Know More" (secondary), both 180px wide.
>
> 6. **Financial Projection Card**: Card with single tab "Financial Projection". Content: restaurant thumbnail (40px circle) with "AI Health Score 82/100", two metric cards side-by-side (Projected ROI 11.2%/yr, Break Even Point Q2 2027), "Key KPIs" label with pill badges "Revenue Growth" and "Profit Margin", and centered "Analyze" secondary button.
>
> 7. **Proceed to Invest**: Simple card with one centered primary button "Proceed to Invest" (180px wide).
>
> Style: Modern fintech UI, Plus Jakarta Sans font, card backgrounds with subtle borders and rounded-lg corners. Use a clean dark or light theme with muted/subtle color palette.

---

## Screen 2: My Portfolio

**Route**: `/investor/myportfolio`
**Content max-width**: 650px, centered

### ASCII Wireframe

```
CONTENT AREA
┌─────────────────────────────────────────────────────────┐
│                    max-w: 650px, centered                │
│                                                          │
│  ┌────────────────────────────────────────────────────┐  │
│  │ PORTFOLIO HEADER                                   │  │
│  │ [👛 0x123...abc] [Copy]          [⛓️ Polygon]     │  │
│  │ ────────────────────────────────────────────────── │  │
│  │ Portfolio Value          Total Investments          │  │
│  │ $12,450                              3              │  │
│  └────────────────────────────────────────────────────┘  │
│                                                          │
│  ┌────────────────────────────────────────────────────┐  │
│  │ PORTFOLIO CARD (aspect 353:217)                    │  │
│  │ ┌────────────────────────────────────────────────┐ │  │
│  │ │  (decorative SVG bg + paper texture)           │ │  │
│  │ │                                                │ │  │
│  │ │    Your investment in Sunset Grill             │ │  │
│  │ │          $2,500.75                             │ │  │
│  │ │    2,500 RMOT-SNG (8%)                         │ │  │
│  │ │    Acquired: Jan 15, 2023                      │ │  │
│  │ │                                                │ │  │
│  │ │  Initial Investment      Current Value         │ │  │
│  │ │      $2,000.00              $2,500.00          │ │  │
│  │ └────────────────────────────────────────────────┘ │  │
│  └────────────────────────────────────────────────────┘  │
│                                                          │
│  ┌────────────────────────────────────────────────────┐  │
│  │ TOKEN LIFECYCLE TABS                               │  │
│  │                                                    │  │
│  │ [====Token Lifecycle====][Current Financial Health] │  │
│  │  (primary border-bottom)   (inactive)              │  │
│  │                                                    │  │
│  │   [My Stake & Claims] [Terms]   ◄─ sub-tabs       │  │
│  │                                                    │  │
│  │   ┌───────────────────────────────────────────┐    │  │
│  │   │ CLAIMS CONTAINER                          │    │  │
│  │   │ (●) Sunset Grill - RMOT-SNG              │    │  │
│  │   │                                           │    │  │
│  │   │ P&L (This Holding):                       │    │  │
│  │   │  · Dividends Claimed: +$150.00 ✓          │    │  │
│  │   │  · Unrealized Gain: +$350.00 (+17.5%) ✓   │    │  │
│  │   │                                           │    │  │
│  │   │ Claimable Earnings                        │    │  │
│  │   │  Available Profit Share (Q2 2025): $80.00 │    │  │
│  │   │  [ ========= Claim $80.00 ========= ]     │    │  │
│  │   │                                           │    │  │
│  │   │ Key Dates                                 │    │  │
│  │   │  Lock-up Ends: (Expired)                  │    │  │
│  │   │  Next Expected Dividend: Est. Q1 2024     │    │  │
│  │   │                                           │    │  │
│  │   │  View All Transaction History...  ◄─ link │    │  │
│  │   └───────────────────────────────────────────┘    │  │
│  │                                                    │  │
│  │   ┌───────────────────────────────────────────┐    │  │
│  │   │ LEVERAGE CONTAINER                        │    │  │
│  │   │ Leverage or Trade Your RMOT-SNG           │    │  │
│  │   │                                           │    │  │
│  │   │ [Use 2,500 RMOT-SNG to Borrow RMUSD]     │    │  │
│  │   │  Max Borrowable: $1,250 RMUSD (50% LTV)  │    │  │
│  │   │                                           │    │  │
│  │   │ [ Stake RMOT-SNG ] (disabled)             │    │  │
│  │   │  (Staking not yet available)              │    │  │
│  │   │                                           │    │  │
│  │   │ [ Swap RMOT-SNG on RMINT DEX ]           │    │  │
│  │   │  Current DEX Price: $0.98                 │    │  │
│  │   └───────────────────────────────────────────┘    │  │
│  └────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────┘
```

### Figma Make Prompt

> Design a crypto portfolio detail page centered at 650px max-width. Vertical scroll with 24px gaps between cards:
>
> 1. **Portfolio Header**: Card with two rows. Top row: wallet icon + truncated address "0x123...abc" with copy button on left, chain icon + "Polygon" on right. Divider line. Bottom row: "Portfolio Value: $12,450" on left (large bold), "Total Investments: 3" on right.
>
> 2. **Ornate Portfolio Card**: 353:217 aspect ratio with decorative SVG background and paper texture. Centered: "Your investment in Sunset Grill" (muted), "$2,500.75" (large bold heading), "2,500 RMOT-SNG (8%)" (primary color), "Acquired: Jan 15, 2023" (small muted). Bottom row: two columns "Initial Investment $2,000.00" and "Current Value $2,500.00".
>
> 3. **Token Lifecycle Tabs**: Two-level tab component. Level 1 has 2 tabs in a bold tab bar with primary border: "Token Lifecycle" (active) and "Current Financial Health". Level 2 sub-tabs: "My Stake & Claims" (active) and "Terms" in a muted rounded tab bar.
>
> Under "My Stake & Claims": a **Claims Card** showing restaurant avatar + name "Sunset Grill - RMOT-SNG", P&L section with green values (+$150.00 dividends, +$350.00 unrealized gain at +17.5%), Claimable Earnings section with "$80.00 Available Profit Share (Q2 2025)" and a full-width primary "Claim $80.00" button, Key Dates (Lock-up Ended, Next Dividend Est. Q1 2024), and a centered underlined link "View All Transaction History for this Asset".
>
> Below the claims: a **Leverage Card** titled "Leverage or Trade Your RMOT-SNG" with 3 stacked buttons: "Use 2,500 RMOT-SNG to Borrow RMUSD" (primary, full width) with helper text "Max Borrowable: $1,250 RMUSD (at 50% LTV)", "Stake RMOT-SNG" (outline, disabled) with helper "(Staking not yet available)", "Swap RMOT-SNG on RMINT DEX" (outline with primary text) with helper "Current DEX Price: $0.98".
>
> Style: Modern fintech, Plus Jakarta Sans, card borders with shadow-sm, green for positive values.

---

## Screen 3: Profile Details

**Route**: `/investor/profile/details`
**Content max-width**: 896px (max-w-4xl), centered

### ASCII Wireframe

```
CONTENT AREA
┌─────────────────────────────────────────────────────────┐
│                  max-w: 896px, centered                  │
│                                                          │
│  My profile information                ◄─ h1, 2xl bold  │
│                                                          │
│  ┌────────────────────────────────────────────────────┐  │
│  │ CARD: Personal details              ◄─ card title  │  │
│  │                                                    │  │
│  │  Name:                                    [Edit]   │  │
│  │  Jane Doe                                          │  │
│  │  ──────────────────────────────────────────────    │  │
│  │  Registered Email:                                 │  │
│  │  jane@example.com (Login ID)                       │  │
│  │  ──────────────────────────────────────────────    │  │
│  │  Phone Number:                            [Edit]   │  │
│  │  +1-555-123-4567                         [Verify]  │  │
│  │  ──────────────────────────────────────────────    │  │
│  │  RMINT user role:                                  │  │
│  │  Investor                                          │  │
│  │  ──────────────────────────────────────────────    │  │
│  │  Joined RMINT:                                     │  │
│  │  January 2025                                      │  │
│  └────────────────────────────────────────────────────┘  │
│                                                          │
│  ┌────────────────────────────────────────────────────┐  │
│  │ CARD: Communication preferences                    │  │
│  │                                                    │  │
│  │  [✓] Email about new Investment Opportunities      │  │
│  │  [✓] Notify of Dividend/Interest Payouts           │  │
│  │  [ ] Platform newsletters                          │  │
│  │                                                    │  │
│  │  [ Save Preferences ]                              │  │
│  └────────────────────────────────────────────────────┘  │
│                                                          │
│  ┌────────────────────────────────────────────────────┐  │
│  │ CARD: Primary login method                         │  │
│  │       (Managed via Clerk/Privy):                   │  │
│  │                                                    │  │
│  │  Login Type:                                       │  │
│  │  Email + Passkey                                   │  │
│  │                                                    │  │
│  │  [ Manage Login & Security on Clerk/Privy  ↗ ]     │  │
│  └────────────────────────────────────────────────────┘  │
│                                                          │
└─────────────────────────────────────────────────────────┘
```

### Figma Make Prompt

> Design a user profile settings page at 896px max-width. Page title "My profile information" in 2xl bold at the top. Three stacked cards below with 24px spacing:
>
> **Card 1 -- Personal Details**: Card with title "Personal details" (xl font). Content is a vertical list of label-value rows with dividers between them. Each row: left side has a small muted label above a medium-weight value. Some rows have an "Edit" outline button on the right (8px height). Fields: Name (read-only), Registered Email with "(Login ID)" badge, Phone Number (with Edit and Verify buttons), RMINT user role (read-only), Joined RMINT date (read-only).
>
> **Card 2 -- Communication Preferences**: Card titled "Communication preferences". Three checkboxes stacked vertically with labels: "Email about new Investment Opportunities" (checked), "Notify of Dividend/Interest Payouts" (checked), "Platform newsletters" (unchecked). A "Save Preferences" button below.
>
> **Card 3 -- Primary Login Method**: Card titled "Primary login method (Managed via Clerk/Privy):". Shows "Login Type: Email + Passkey". An outline button "Manage Login & Security on Clerk/Privy" with an external link arrow icon.
>
> Style: Clean fintech profile page, Plus Jakarta Sans, cards with subtle border and shadow-sm, muted labels, medium-weight values.

---

## Screen 4: KYC Verification

**Route**: `/investor/profile/kyc`
**Content max-width**: 896px (max-w-4xl), centered

### ASCII Wireframe

```
CONTENT AREA
┌─────────────────────────────────────────────────────────┐
│                  max-w: 896px, centered                  │
│                                                          │
│  KYC Verification                      ◄─ h1, 2xl bold  │
│                                                          │
│           ┌─────────────────────────────────────┐        │
│           │ ⚠ Important Information             │        │
│           │ · All fields marked * are required  │        │
│           │ · Information is encrypted          │        │
│           │ · Documents must be clear           │        │
│           │ · Documents must be < 5MB           │        │
│           └─────────────────────────────────────┘        │
│                                                          │
│  ┌────────────────────────────────────────────────────┐  │
│  │ CARD: Personal Information                         │  │
│  │ "Please provide your personal details..."          │  │
│  │                                                    │  │
│  │  ┌─────────────────┐  ┌─────────────────┐         │  │
│  │  │ First Name *    │  │ Last Name *     │         │  │
│  │  │ [____________]  │  │ [____________]  │         │  │
│  │  └─────────────────┘  └─────────────────┘         │  │
│  │  ┌─────────────────┐  ┌─────────────────┐         │  │
│  │  │ Email *         │  │ Phone *         │         │  │
│  │  │ [____________]  │  │ [+1-XXX-XXX-XX] │         │  │
│  │  └─────────────────┘  └─────────────────┘         │  │
│  │  ┌─────────────────┐  ┌─────────────────┐         │  │
│  │  │ SSN *           │  │ Date of Birth * │         │  │
│  │  │ [XXX-XX-XXXX]   │  │ [mm/dd/yyyy]    │         │  │
│  │  └─────────────────┘  └─────────────────┘         │  │
│  │  (SSN is encrypted and securely stored)            │  │
│  └────────────────────────────────────────────────────┘  │
│                                                          │
│  ┌────────────────────────────────────────────────────┐  │
│  │ CARD: Address Information                          │  │
│  │ "Provide your current residential address"         │  │
│  │                                                    │  │
│  │  ┌──────────────────────────────────────────┐      │  │
│  │  │ Street Address * (full width)            │      │  │
│  │  │ [____________________________________]   │      │  │
│  │  └──────────────────────────────────────────┘      │  │
│  │  ┌─────────────────┐  ┌─────────────────┐         │  │
│  │  │ City *          │  │ State *         │         │  │
│  │  │ [____________]  │  │ [____________]  │         │  │
│  │  └─────────────────┘  └─────────────────┘         │  │
│  │  ┌─────────────────┐  ┌─────────────────┐         │  │
│  │  │ Zip Code *      │  │ Country *       │         │  │
│  │  │ [____________]  │  │ [United States] │         │  │
│  │  └─────────────────┘  └─────────────────┘         │  │
│  └────────────────────────────────────────────────────┘  │
│                                                          │
│  ┌────────────────────────────────────────────────────┐  │
│  │ CARD: Identity Verification                        │  │
│  │ "Please provide photos and identification docs"    │  │
│  │                                                    │  │
│  │  Selfie Photo *                                    │  │
│  │  ┌──────────────────────────────────────┐          │  │
│  │  │  ┌────────────────────────┐          │          │  │
│  │  │  │                        │          │          │  │
│  │  │  │    📷  Take a Selfie   │          │          │  │
│  │  │  │  Click to activate     │          │          │  │
│  │  │  │    your camera         │          │          │  │
│  │  │  │                        │          │          │  │
│  │  │  │   [ Open Camera ]      │          │          │  │
│  │  │  └────────────────────────┘          │          │  │
│  │  │  (dashed border upload area)         │          │  │
│  │  └──────────────────────────────────────┘          │  │
│  │  "Face clearly visible and well-lit"               │  │
│  │                                                    │  │
│  │  ┌──────────────────┐  ┌──────────────────┐       │  │
│  │  │ Driver's License*│  │ Utility Bill *   │       │  │
│  │  │ ┌──────────────┐ │  │ ┌──────────────┐ │       │  │
│  │  │ │  📤 Upload   │ │  │ │  📤 Upload   │ │       │  │
│  │  │ │   License    │ │  │ │    Bill      │ │       │  │
│  │  │ └──────────────┘ │  │ └──────────────┘ │       │  │
│  │  │ JPG,PNG,PDF <5MB │  │ Recent (<3 mo.)  │       │  │
│  │  └──────────────────┘  └──────────────────┘       │  │
│  └────────────────────────────────────────────────────┘  │
│                                                          │
│  ┌────────────────────────────────────────────────────┐  │
│  │ ℹ Important Notes:                                 │  │
│  │ · I certify all information is accurate...         │  │
│  │ · Your data is processed per privacy policy...     │  │
│  │ · Processing takes 1-3 business days...            │  │
│  └────────────────────────────────────────────────────┘  │
│                                                          │
│                    [ Submit KYC ]                         │
│                                                          │
└─────────────────────────────────────────────────────────┘
```

### Figma Make Prompt

> Design a KYC (Know Your Customer) verification form page at 896px max-width. Top: page title "KYC Verification" (2xl bold), then a red/destructive-tinted alert box with bullet points about required fields, encryption, and file size limits.
>
> **Card 1 -- Personal Information**: Card with title and description. A 2-column grid of form fields (single column on mobile): First Name (text), Last Name (text), Email (email), Phone (+1-XXX-XXX-XXXX masked input), SSN (XXX-XX-XXXX masked, with "encrypted" helper text below), Date of Birth (date picker). All fields marked required with asterisk.
>
> **Card 2 -- Address Information**: Card with title and description. Full-width Street Address field spanning both columns, then 2-column grid: City, State, Zip Code, Country (defaulting to "United States"). All required.
>
> **Card 3 -- Identity Verification**: Card with title and description. First: a Selfie Photo section with a large dashed-border upload area containing a camera icon, "Take a Selfie" heading, instruction text, and "Open Camera" button. Below the selfie: a 2-column grid with two dashed-border file upload areas: "Driver's License" (accepts JPG/PNG/PDF, max 5MB) and "Utility Bill" (recent, less than 3 months).
>
> Footer: muted info alert with certification, privacy, and processing time notes. Centered "Submit KYC" primary button (160px wide).
>
> Style: Clean fintech form, Plus Jakarta Sans, 2-column responsive grid, card sections with subtle borders, destructive alert at top, muted info alert at bottom.

---

## Screen 5: Smart Account Overview

**Route**: `/investor/wallet/smart-account`
**Content max-width**: 896px (max-w-4xl), centered

### ASCII Wireframe

```
CONTENT AREA
┌─────────────────────────────────────────────────────────┐
│                  max-w: 896px, centered                  │
│                                                          │
│  My RMINT Smart Account                ◄─ h1, 2xl bold  │
│  Powered by Alchemy Account Kit         ◄─ description   │
│                                                          │
│  ┌────────────────────────────────────────────────────┐  │
│  │ CARD: Smart Account Details (on Polygon)           │  │
│  │                                                    │  │
│  │  ┌─────────────────┐  ┌─────────────────┐         │  │
│  │  │ Account Type    │  │ Address         │         │  │
│  │  │ ERC-4337 Smart  │  │ 0xInvestor...   │         │  │
│  │  │ Account         │  │ [Copy] [↗]      │         │  │
│  │  └─────────────────┘  └─────────────────┘         │  │
│  │  ┌─────────────────┐  ┌─────────────────┐         │  │
│  │  │ Status          │  │ Date Activated  │         │  │
│  │  │ [●Deployed &    │  │ Feb 15, 2025    │         │  │
│  │  │   Active]       │  │                 │         │  │
│  │  └─────────────────┘  └─────────────────┘         │  │
│  └────────────────────────────────────────────────────┘  │
│                                                          │
│  ┌────────────────────────────────────────────────────┐  │
│  │ CARD: Key Features                                 │  │
│  │ (Network Agnostic...)                              │  │
│  │                                                    │  │
│  │  ✓ Seamless Logins & Signers...                    │  │
│  │  ✓ Gas Sponsorship by RMINT...                     │  │
│  │  ✓ Enhanced Security Features                      │  │
│  └────────────────────────────────────────────────────┘  │
│                                                          │
│  ┌────────────────────────────────────────────────────┐  │
│  │ CARD: Current Balances (on Polygon)                │  │
│  │                                                    │  │
│  │  ┌─────────┬──────────┬────────────┬─────────┐    │  │
│  │  │ TOKEN   │ BALANCE  │ USD VALUE  │ ACTIONS │    │  │
│  │  ├─────────┼──────────┼────────────┼─────────┤    │  │
│  │  │RMOT-SNG │ 1,000.00 │ $1,250.00  │[View   ]│    │  │
│  │  │         │          │            │[ Hldg  ]│    │  │
│  │  ├─────────┼──────────┼────────────┼─────────┤    │  │
│  │  │ RMUSD   │  250.75  │  $250.75   │[Manage ]│    │  │
│  │  │         │          │            │[ RMUSD ]│    │  │
│  │  └─────────┴──────────┴────────────┴─────────┘    │  │
│  └────────────────────────────────────────────────────┘  │
│                                                          │
└─────────────────────────────────────────────────────────┘
```

### Figma Make Prompt

> Design a smart wallet account overview page at 896px max-width. Title "My RMINT Smart Account" (2xl bold) with subtitle "Powered by Alchemy Account Kit".
>
> **Card 1 -- Account Details**: Card titled "Your Smart Account Details (on Polygon)". A 2x2 grid of detail cells: "Account Type: ERC-4337 Smart Account", "Address: 0xInvestor...789" with copy and external-link icon buttons, "Status:" with a green badge "Deployed & Active", "Date Activated: Feb 15, 2025".
>
> **Card 2 -- Key Features**: Card titled "Key Features (Network Agnostic...)". A vertical list with green checkmark icons: "Seamless Logins & Signers...", "Gas Sponsorship by RMINT...", "Enhanced Security Features".
>
> **Card 3 -- Current Balances**: Card titled "Current Balances (on Polygon...)". A data table with 4 columns: TOKEN, BALANCE, USD VALUE (Est.), ACTIONS. Two rows: RMOT-SNG token with balance 1,000.00 / $1,250.00 and an outline "View Hldg" button; RMUSD with balance 250.75 / $250.75 and a primary "Manage RMUSD" button.
>
> Style: Fintech wallet UI, Plus Jakarta Sans, clean table with column headers, green status badge, icon buttons for copy/external link.

---

## Screen 6: Personal Wallet (Link External Wallet)

**Route**: `/investor/wallet/personal`
**Content max-width**: 896px (max-w-4xl), centered

### ASCII Wireframe

```
CONTENT AREA
┌─────────────────────────────────────────────────────────┐
│                  max-w: 896px, centered                  │
│                                                          │
│  Linked external self-custodial wallets ◄─ h1           │
│  ┌─ info card ──────────────────────────────────────┐   │
│  │ Description about linking EOA wallets...          │   │
│  └──────────────────────────────────────────────────┘   │
│                                                          │
│  ┌────────────────────────────────────────────────────┐  │
│  │ CARD: Currently linked external wallets            │  │
│  │                                                    │  │
│  │  ┌──────────────┬──────────┬──────────┬────────┐  │  │
│  │  │ ADDRESS      │ NICKNAME │ ADDED ON │ACTIONS │  │  │
│  │  ├──────────────┼──────────┼──────────┼────────┤  │  │
│  │  │0xPersonal... │ MetaMask │ Jan 2025 │[Unlink]│  │  │
│  │  └──────────────┴──────────┴──────────┴────────┘  │  │
│  │                                                    │  │
│  │  [+ Link new external wallet]                      │  │
│  │  (MetaMask/WalletConnect + signature verification) │  │
│  └────────────────────────────────────────────────────┘  │
│                                                          │
│  ┌────────────────────────────────────────────────────┐  │
│  │ CARD: How wallet linking works                     │  │
│  │                                                    │  │
│  │  ℹ Verification process description                │  │
│  │  ⚠ Security note                                   │  │
│  │  ⚠ Use cases                                       │  │
│  └────────────────────────────────────────────────────┘  │
│                                                          │
└─────────────────────────────────────────────────────────┘
```

### Figma Make Prompt

> Design an external wallet management page at 896px max-width. Title "Linked external self-custodial wallets" with an info card describing EOA wallet linking.
>
> **Card 1 -- Linked Wallets**: Table with columns: Address (monospace, truncated), Nickname, Added on, Actions. One row showing a MetaMask wallet with an "Unlink" outline small button. Below the table: a "Link new external wallet" primary button with plus icon, and helper text about MetaMask/WalletConnect and signature verification. Empty state text: "(No additional wallets linked yet)".
>
> **Card 2 -- How It Works**: Card with three info sections, each with an icon (info circle or alert circle) and explanatory text about verification process, security, and use cases.
>
> Style: Fintech wallet management, monospace font for addresses, clean table, Plus Jakarta Sans for everything else.

---

## Screen 7: Wallet Signers

**Route**: `/investor/wallet/signers`
**Content max-width**: 896px (max-w-4xl), centered

### ASCII Wireframe

```
CONTENT AREA
┌─────────────────────────────────────────────────────────┐
│                  max-w: 896px, centered                  │
│                                                          │
│  Smart account signers & MFA           ◄─ h1            │
│  Description about signers and MFA...                    │
│                                                          │
│  ┌────────────────────────────────────────────────────┐  │
│  │ CARD: Primary signing method(s)                    │  │
│  │ (managed via Alchemy Account Kit)                  │  │
│  │                                                    │  │
│  │  🔑 Passkeys                                       │  │
│  │  ┌────────────────────────────────────────────┐    │  │
│  │  │ 📱 iPhone 15 Pro                  Jan 2025 │    │  │
│  │  │                      [Details] [Revoke]    │    │  │
│  │  ├────────────────────────────────────────────┤    │  │
│  │  │ 💻 MacBook Pro                    Feb 2025 │    │  │
│  │  │                      [Details] [Revoke]    │    │  │
│  │  └────────────────────────────────────────────┘    │  │
│  │                                                    │  │
│  │  [+ Add new device/passkey as signer]              │  │
│  └────────────────────────────────────────────────────┘  │
│                                                          │
│  ┌────────────────────────────────────────────────────┐  │
│  │ CARD: Email link/OTP as primary factor             │  │
│  │                                                    │  │
│  │  ✉ Email                                           │  │
│  │    user@example.com          [● Active]  ◄─ badge  │  │
│  └────────────────────────────────────────────────────┘  │
│                                                          │
│  ┌────────────────────────────────────────────────────┐  │
│  │ CARD: Multi-factor authentication (MFA)            │  │
│  │                                                    │  │
│  │  ⚠ Authenticator app not configured                │  │
│  │  ┌──────────────────────────────────────────┐      │  │
│  │  │ WARNING: Enable MFA for enhanced security │      │  │
│  │  └──────────────────────────────────────────┘      │  │
│  │                                                    │  │
│  │  [ Setup authenticator app MFA ]  ◄─ destructive   │  │
│  └────────────────────────────────────────────────────┘  │
│                                                          │
│  ┌────────────────────────────────────────────────────┐  │
│  │ CARD: Account recovery options                     │  │
│  │ (via Alchemy Account Kit)                          │  │
│  │                                                    │  │
│  │  ⚠ No additional recovery options configured.      │  │
│  └────────────────────────────────────────────────────┘  │
│                                                          │
│  ┌────────────────────────────────────────────────────┐  │
│  │ CARD: Security & signers (additional)              │  │
│  │                                                    │  │
│  │  Registered devices/passkeys:                      │  │
│  │  📱 iPhone 15 Pro     Jan 2025    [ℹ] [🗑]        │  │
│  │  💻 MacBook Pro       Feb 2025    [ℹ] [🗑]        │  │
│  │                                                    │  │
│  │  [+ Add new device/passkey for signing]            │  │
│  │                                                    │  │
│  │  Recovery options:                                 │  │
│  │  [Configure recovery methods (If applicable)]      │  │
│  │                                                    │  │
│  │  Session & dApp connections:                       │  │
│  │  ⚠ No active dApp sessions...                     │  │
│  │  [Manage connected dApps (Future V2)]              │  │
│  └────────────────────────────────────────────────────┘  │
│                                                          │
└─────────────────────────────────────────────────────────┘
```

### Figma Make Prompt

> Design a wallet security and signer management page at 896px max-width. Title "Smart account signers & MFA" with description text. Five stacked cards:
>
> **Card 1 -- Primary Signing Methods**: Title with "(managed via Alchemy Account Kit)". Passkeys section with a key icon, then a list of registered devices -- each showing a device icon (phone/laptop), device name, registration date, and two small buttons "Details" (outline) and "Revoke" (ghost, red/destructive text). Below: "Add new device/passkey as signer" button with plus-circle icon.
>
> **Card 2 -- Email OTP**: Shows mail icon + email address "user@example.com" with a green "Active" badge.
>
> **Card 3 -- MFA**: Alert-circle icon with warning "Authenticator app not configured". Yellow/warning alert box encouraging MFA. Large "Setup authenticator app MFA" button in destructive/red style.
>
> **Card 4 -- Account Recovery**: Alert message "No additional recovery options configured."
>
> **Card 5 -- Additional Security**: Device list with info and delete icon buttons, "Add new device" button, "Configure recovery methods" outline button, "Manage connected dApps (Future V2)" outline button.
>
> Style: Security-focused fintech UI, device icons, warning alerts, destructive-red MFA CTA, green active badges.

---

## Screen 8: Bank Accounts

**Route**: `/investor/bank-accounts`
**Content max-width**: 896px (max-w-4xl), centered

### ASCII Wireframe

```
CONTENT AREA
┌─────────────────────────────────────────────────────────┐
│                  max-w: 896px, centered                  │
│                                                          │
│  Manage bank accounts                  ◄─ h1            │
│  Description about Stripe/ACH...                         │
│                                                          │
│  ┌─ info card ──────────────────────────────────────┐   │
│  │ Description about linking bank accounts...        │   │
│  └──────────────────────────────────────────────────┘   │
│                                                          │
│  ┌────────────────────────────────────────────────────┐  │
│  │ CARD: Linked bank accounts                         │  │
│  │                                                    │  │
│  │  ┌──────────┬──────────┬──────┬────────┬────────┐ │  │
│  │  │BANK NAME │ NICKNAME │LAST 4│ STATUS │ACTIONS │ │  │
│  │  ├──────────┼──────────┼──────┼────────┼────────┤ │  │
│  │  │Chase     │ Checking │ 4567 │[●Veri- │[Remove]│ │  │
│  │  │          │          │      │ fied]  │        │ │  │
│  │  ├──────────┼──────────┼──────┼────────┼────────┤ │  │
│  │  │Wells     │ Savings  │ 8901 │[○Pend- │[Verify]│ │  │
│  │  │Fargo     │          │      │ ing]   │        │ │  │
│  │  └──────────┴──────────┴──────┴────────┴────────┘ │  │
│  └────────────────────────────────────────────────────┘  │
│                                                          │
│  ┌────────────────────────────────────────────────────┐  │
│  │ CENTERED CARD                                      │  │
│  │  [+ Link new bank account via Stripe/Plaid]        │  │
│  │  (Opens Stripe/Plaid Link flow)                    │  │
│  └────────────────────────────────────────────────────┘  │
│                                                          │
│  ┌────────────────────────────────────────────────────┐  │
│  │ CARD: Recent USD deposit activity                  │  │
│  │ (via bank transfer)                                │  │
│  │                                                    │  │
│  │  ┌──────────┬──────────┬──────────┬────────────┐  │  │
│  │  │  DATE    │ AMOUNT   │ STATUS   │DESTINATION │  │  │
│  │  ├──────────┼──────────┼──────────┼────────────┤  │  │
│  │  │Jan 15    │ $1,000   │[●Compl.] │Smart Acct  │  │  │
│  │  │Jan 10    │  $500    │[○Pend.]  │Smart Acct  │  │  │
│  │  └──────────┴──────────┴──────────┴────────────┘  │  │
│  └────────────────────────────────────────────────────┘  │
│                                                          │
│  ┌────────────────────────────────────────────────────┐  │
│  │ ⚠ Important Information:                           │  │
│  │ · ACH transfers take 1-3 business days             │  │
│  │ · Bank details securely stored                     │  │
│  │ · RMINT does not store full account numbers        │  │
│  │ · Test deposits may be used for verification       │  │
│  └────────────────────────────────────────────────────┘  │
│                                                          │
└─────────────────────────────────────────────────────────┘
```

### Figma Make Prompt

> Design a bank account management page at 896px max-width. Title "Manage bank accounts" with description about Stripe/ACH. An info card below the title.
>
> **Card 1 -- Linked Accounts Table**: Card titled "Linked bank accounts". Table with 5 columns: Bank Name, Account Nickname, Last 4 digits, Status (badges: green "Verified" or yellow "Pending"), Actions ("Remove" outline button for verified, "Verify" outline button for pending).
>
> **Card 2 -- Link CTA**: Centered card with a single outline button "Link new bank account via Stripe/Plaid" with plus-circle icon. Helper text below about Stripe/Plaid Link flow.
>
> **Card 3 -- Deposit Activity Table**: Card titled "Recent USD deposit activity (via bank transfer)". Table with 4 columns: Date, Amount (USD), Status (green "Completed" or yellow "Pending" badges), RMINT Destination.
>
> **Footer Alert**: Warning alert with bullet points about ACH transfer timing, secure storage, account number safety, and test deposit verification.
>
> Style: Banking fintech UI, clean data tables, green/yellow status badges, Plus Jakarta Sans, alert with icon at bottom.

---

## Screen 9: Bank Transfer

**Route**: `/investor/bank-transfer`
**Content max-width**: 896px (max-w-4xl), centered

### ASCII Wireframe

```
CONTENT AREA
┌─────────────────────────────────────────────────────────┐
│                  max-w: 896px, centered                  │
│                                                          │
│  (Same component as Bank Accounts -- BankAccountsForm)   │
│  See Screen 8 above for identical layout                 │
│                                                          │
│  This screen renders the same BankAccountsForm component │
│  which shows: linked accounts table, link CTA,           │
│  deposit activity table, and footer alert.               │
│                                                          │
└─────────────────────────────────────────────────────────┘
```

### Figma Make Prompt

> Same as Screen 8 (Bank Accounts). This route renders the identical BankAccountsForm component. In Figma, link this screen to the same design as the Bank Accounts page, or create a shared component instance.

---

## Screen 10: Link Bank Account (Stripe Form)

**Route**: `/investor/banking/link`
**Content max-width**: 672px (max-w-2xl), centered

### ASCII Wireframe -- Form State

```
CONTENT AREA
┌─────────────────────────────────────────────────────────┐
│                  max-w: 672px, centered                  │
│                                                          │
│  [← Back to Bank Transfers]           ◄─ ghost button   │
│                                                          │
│  ┌────────────────────────────────────────────────────┐  │
│  │ CARD: Link Bank Account                            │  │
│  │                                                    │  │
│  │  (🏦)    ◄─ building icon in muted circle          │  │
│  │  Link Bank Account                ◄─ card title     │  │
│  │  Set up ACH transfers...          ◄─ description    │  │
│  │                                                    │  │
│  │  Account Holder Name *                              │  │
│  │  [Full legal name on account___________________]   │  │
│  │                                                    │  │
│  │  ┌─────────────────────┐ ┌─────────────────────┐  │  │
│  │  │ Routing Number *    │ │ Account Number *    │  │  │
│  │  │ [e.g. 123456789__] │ │ [Bank Account Num_] │  │  │
│  │  └─────────────────────┘ └─────────────────────┘  │  │
│  │                                                    │  │
│  │  Bank Name *                                       │  │
│  │  [e.g. Chase, Wells Fargo____________________]    │  │
│  │                                                    │  │
│  │  ┌─────────────────────┐ ┌─────────────────────┐  │  │
│  │  │ Phone Number *      │ │ Email *             │  │  │
│  │  │ [(555) 123-4567___] │ │ [Enter your email_] │  │  │
│  │  └─────────────────────┘ └─────────────────────┘  │  │
│  │                                                    │  │
│  │  [✓] I authorize verification of my bank           │  │
│  │      account via Stripe...                         │  │
│  │                                                    │  │
│  │  (Email used for Stripe verification)              │  │
│  │                                                    │  │
│  │  [=========== Link Bank Account ===========]       │  │
│  │                                                    │  │
│  │  ℹ Stripe validates your details and may use       │  │
│  │    micro-deposits for verification.                │  │
│  └────────────────────────────────────────────────────┘  │
│                                                          │
└─────────────────────────────────────────────────────────┘
```

### ASCII Wireframe -- Verification Pending State

```
CONTENT AREA
┌─────────────────────────────────────────────────────────┐
│                  max-w: 672px, centered                  │
│                                                          │
│  ┌────────────────────────────────────────────────────┐  │
│  │ CARD: Awaiting bank verification...                │  │
│  │                                                    │  │
│  │              (🛡️)                                   │  │
│  │     ShieldCheck icon, 64px, muted circle           │  │
│  │                                                    │  │
│  │  Awaiting bank verification...  ◄─ title, 2xl      │  │
│  │                                                    │  │
│  │  Please check your email for next steps            │  │
│  │                                                    │  │
│  │  Description about Stripe notification             │  │
│  │  and processing timeline...                        │  │
│  │                                                    │  │
│  │  ┌──────────────────────────────────────────┐      │  │
│  │  │ ℹ Notification message about pending     │      │  │
│  │  │   verification                           │      │  │
│  │  └──────────────────────────────────────────┘      │  │
│  │                                                    │  │
│  │  [======= Return to Bank Transfers =======]        │  │
│  │                 ◄─ secondary, full width            │  │
│  └────────────────────────────────────────────────────┘  │
│                                                          │
└─────────────────────────────────────────────────────────┘
```

### Figma Make Prompt

> Design a bank account linking form with TWO states at 672px max-width:
>
> **State 1 -- Form**: A ghost "Back to Bank Transfers" button with left arrow at top. Then a card with centered building icon in a muted circle at top, title "Link Bank Account", description about ACH transfers. Form fields: "Account Holder Name" (full width text input), then a 2-column row with "Routing Number" and "Account Number", "Bank Name" (full width), then a 2-column row with "Phone Number" and "Email". All fields required with asterisks. Below: authorization checkbox, helper text about email usage for Stripe, a full-width primary "Link Bank Account" button, and small info text about Stripe micro-deposits.
>
> **State 2 -- Verification Pending**: A card with centered layout: large shield-check icon (64px) in a muted circle, title "Awaiting bank verification..." (2xl), subtitle "Please check your email for next steps", description paragraphs about Stripe notification and timing, an info alert box, and a full-width secondary "Return to Bank Transfers" button.
>
> Style: Clean bank onboarding form, centered card layout, Plus Jakarta Sans, Stripe-inspired trust indicators, 2-column form grid where logical.

---

## Appendix: Design Token Reference

For use in all Figma Make prompts:

| Token | Value | Usage |
|-------|-------|-------|
| Font Primary | Plus Jakarta Sans | All UI text |
| Font Secondary | Lora | Ornate card headings (optional) |
| Font Tertiary | Open Sans | Body text alternative |
| Background | `#0a0a0b` (dark) / `#ffffff` (light) | Page background |
| Card BG | `#111113` (dark) / `#ffffff` (light) | Card surfaces |
| Muted BG | `#1a1a1d` (dark) / `#f4f4f5` (light) | Muted surfaces, input bgs |
| Border | `#27272a` (dark) / `#e4e4e7` (light) | Card and input borders |
| Foreground | `#fafafa` (dark) / `#09090b` (light) | Primary text |
| Muted FG | `#a1a1aa` (dark) / `#71717a` (light) | Labels, descriptions |
| Primary | `#6366f1` | Buttons, links, active states |
| Destructive | `#ef4444` | Error states, delete actions |
| Success Green | `#22c55e` | Positive values, verified badges |
| Warning Yellow | `#eab308` | Pending states |
| Border Radius | 8px (rounded-lg) | Cards, buttons, inputs |
| Card Shadow | 0 1px 2px rgba(0,0,0,0.05) | shadow-sm |
| Sidebar Width | 264px expanded / 64px collapsed | Navigation |
| Header Height | 56px | Sticky top bar |
| Content Padding | 24px | Main content area |
| Card Padding | 24px | Inside cards |
| Section Gap | 24px | Between cards |
| Grid Gap | 16px | Inside grids |
| Button Height (CTA) | 48px | Prominent buttons |
| Button Height (Std) | 44px | Standard buttons |
| Button Height (Sm) | 32px | Small/inline buttons |
| Button Width (CTA) | 180px | Fixed-width CTA buttons |
