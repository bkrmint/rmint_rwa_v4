# RMINT Chef Screens -- Wireframes & Figma Make Prompts

> **Screens covered**: 13 built chef screens.
> **Key finding**: Nearly all Chef screens reuse the exact same shared components as Investor screens. The only difference is the sidebar and the branding. Wireframes reference the Investor wireframe equivalents where identical.

---

## Global Chef Shell

Chef screens use the dedicated Chef sidebar (264px) with a restaurant context selector at top.

```
+==================+===========================================+
| SIDEBAR (264px)  | HEADER BAR (h-56px, sticky)               |
| RMINT CHEF       | [☰ Toggle] [🌙 Theme] | Breadcrumb > Path |
|                  |===========================================|
| Current Rest.:   |                                           |
| Pasta Palace NYC |  CONTENT AREA                             |
| [Switch]         |  (screen-specific content)                |
| ──────────────── |                                           |
| ▸ Restaurant     |                                           |
|   Dashboard      |                                           |
|                  |                                           |
| FINANCIALS       |                                           |
| ▸ Report Fin.    |                                           |
| ▸ Past Reports   |                                           |
| ▸ Distribution   |                                           |
|                  |                                           |
| MY EQUITY        |                                           |
| ▸ Vesting Status |                                           |
| ▸ Claim RMOTs    |                                           |
| ▸ Claim Divid.   |                                           |
|                  |                                           |
| OPERATIONS (AI)  |                                           |
| ▸ Performance    |                                           |
| ▸ Recommend.     |                                           |
|                  |                                           |
| MY ACCOUNT       |                                           |
| ▾ Profile & KYC  |                                           |
|   · Details      |                                           |
|   · KYC          |                                           |
|   · Bank Xfer    |                                           |
| ▾ On-Chain Wallet|                                           |
|   · Smart Acct   |                                           |
|   · Signers      |                                           |
|   · Personal     |                                           |
|                  |                                           |
| GENERAL          |                                           |
| ▸ Switch Rest.   |                                           |
| ▸ Settings       |                                           |
| ──────────────── |                                           |
| [Logout]         |                                           |
+==================+===========================================+
```

**Figma Make -- Chef Shell Prompt**:

> Design a web app sidebar at 264px wide for a "Chef" role. Top branding: "RMINT CHEF" in bold. Below: a restaurant context selector card showing "Current Restaurant: Pasta Palace NYC" with a "Switch" button. Navigation sections: FINANCIALS (Report Financials, View Past Reports, Distribution History), MY EQUITY (Vesting Status, Claim Vested RMOTs, Claim Dividends), OPERATIONS AI-POWERED (Performance Insights, Recommendations), MY ACCOUNT (expandable: Profile Details, KYC Verification, Bank Transfer; expandable: Smart Account, Signing Device, Personal Wallet), GENERAL (Switch Restaurant View, Settings). Logout button at bottom. Plus Jakarta Sans, fintech dark sidebar.

---

## Screen 1: Chef Restaurant Dashboard

**Route**: `/chef/:restaurantId`
**Status**: Placeholder / minimal content

```
CONTENT AREA
┌──────────────────────────────────┐
│  (Empty / minimal placeholder)   │
│  Restaurant-specific dashboard   │
└──────────────────────────────────┘
```

### Figma Make Prompt

> Design a placeholder restaurant dashboard page for a chef role. Minimal content with heading indicating the restaurant ID. This is a stub screen awaiting implementation.

---

## Screen 2: Profile Details

**Route**: `/chef/profile/details`
**Component**: `<ChefProfile />` (same as `InvestorProfile`)

**Identical layout to Investor Screen 3 (Profile Details)** in `docs/INVESTOR_WIREFRAMES.md`.

The only differences:
- Page title still reads "My profile information"
- RMINT user role field shows "Chef" instead of "Investor"
- Sidebar is the Chef sidebar

### Figma Make Prompt

> Same as Investor Profile Details (see INVESTOR_WIREFRAMES.md Screen 3). Change the role value to "Chef" and use the Chef sidebar shell.

---

## Screen 3: KYC Verification

**Route**: `/chef/profile/kyc`
**Component**: `<KycForm />` (identical to investor)

**Identical layout to Investor Screen 4 (KYC Verification)** in `docs/INVESTOR_WIREFRAMES.md`.

### Figma Make Prompt

> Same as Investor KYC Verification (see INVESTOR_WIREFRAMES.md Screen 4). Use the Chef sidebar shell.

---

## Screen 4: Smart Account

**Route**: `/chef/wallet/smart-account`
**Component**: `<AlchemySmartAccount />` (identical to investor)

**Identical layout to Investor Screen 5 (Smart Account)** in `docs/INVESTOR_WIREFRAMES.md`.

### Figma Make Prompt

> Same as Investor Smart Account Overview (see INVESTOR_WIREFRAMES.md Screen 5). Use the Chef sidebar shell.

---

## Screen 5: Personal Wallet (Link External)

**Route**: `/chef/wallet/personal`
**Component**: `<LinkExternalWallet />` (identical to investor)

**Identical layout to Investor Screen 6 (Personal Wallet)** in `docs/INVESTOR_WIREFRAMES.md`.

### Figma Make Prompt

> Same as Investor Personal Wallet / Link External Wallet (see INVESTOR_WIREFRAMES.md Screen 6). Use the Chef sidebar shell.

---

## Screen 6: Wallet Signers

**Route**: `/chef/wallet/signers`
**Components**: `<AlchemySigningDevice />` + `<SignerManagement />` (identical to investor)

**Identical layout to Investor Screen 7 (Wallet Signers)** in `docs/INVESTOR_WIREFRAMES.md`.

### Figma Make Prompt

> Same as Investor Wallet Signers (see INVESTOR_WIREFRAMES.md Screen 7). Use the Chef sidebar shell.

---

## Screen 7: Bank Transfer

**Route**: `/chef/bank-transfer`
**Component**: `<BankAccountsForm />` (identical to investor)

**Identical layout to Investor Screen 8 (Bank Accounts)** in `docs/INVESTOR_WIREFRAMES.md`.

### Figma Make Prompt

> Same as Investor Bank Accounts (see INVESTOR_WIREFRAMES.md Screen 8). Use the Chef sidebar shell.

---

## Screen 8: Account Identity (Redirect)

**Route**: `/chef/account/identity`
**Behavior**: Server-side redirect to `/chef/profile/details`

No wireframe needed -- this is a redirect.

---

## Screen 9: Account Identity Profile

**Route**: `/chef/account/identity/profile`
**Component**: `<ChefProfile />` (same component as Screen 2)

**Identical layout to Screen 2 above / Investor Screen 3**.

---

## Screen 10: Account Identity KYC

**Route**: `/chef/account/identity/kyc`
**Components**: `<KYCForm />` + `<KycVerified />`

```
CONTENT AREA
┌─────────────────────────────────────────────────────────┐
│                  max-w: 896px, centered                  │
│                                                          │
│  ┌────────────────────────────────────────────────────┐  │
│  │ KYC FORM                                           │  │
│  │ (Identical to Investor KYC Form - Screen 4)        │  │
│  │ See INVESTOR_WIREFRAMES.md for full layout          │  │
│  └────────────────────────────────────────────────────┘  │
│                                                          │
│           ↕ space-y-8 gap                                │
│                                                          │
│  ┌────────────────────────────────────────────────────┐  │
│  │ KYC VERIFIED STATUS                                │  │
│  │ (Additional component showing KYC status)          │  │
│  │ Displays verification status, approved date,       │  │
│  │ and any additional verification badges             │  │
│  └────────────────────────────────────────────────────┘  │
│                                                          │
└─────────────────────────────────────────────────────────┘
```

### Figma Make Prompt

> Design a KYC page that combines two sections: first the KYC submission form (same as Investor KYC form -- see INVESTOR_WIREFRAMES.md Screen 4), then below it (with 32px gap) a "KYC Verified" status card showing the verification result, approval date, and status badges. Use the Chef sidebar shell.

---

## Screen 11: Account Wallet Overview

**Route**: `/chef/account/wallet/overview`
**Components**: `<SmartAccountOverview />` + `<SmartAccountOnboarding />`

```
CONTENT AREA
┌─────────────────────────────────────────────────────────┐
│                                                          │
│  ┌────────────────────────────────────────────────────┐  │
│  │ SMART ACCOUNT OVERVIEW                             │  │
│  │ (Smart account status, details, features)          │  │
│  └────────────────────────────────────────────────────┘  │
│                                                          │
│           ↕ space-y-10 gap (40px)                        │
│                                                          │
│  ┌────────────────────────────────────────────────────┐  │
│  │ SMART ACCOUNT ONBOARDING                           │  │
│  │ (Onboarding wizard / setup steps if not yet        │  │
│  │  configured)                                       │  │
│  └────────────────────────────────────────────────────┘  │
│                                                          │
└─────────────────────────────────────────────────────────┘
```

### Figma Make Prompt

> Design a wallet overview page with two stacked sections (40px gap): a Smart Account Overview card showing account status, wallet address, deployment status, and key features; and below it a Smart Account Onboarding section with setup steps/wizard for first-time configuration. Use the Chef sidebar shell.

---

## Screen 12: Account Wallet External

**Route**: `/chef/account/wallet/external`
**Component**: `<LinkExternalWallet />` (identical to investor)

**Identical layout to Investor Screen 6 (Personal Wallet)** in `docs/INVESTOR_WIREFRAMES.md`.

---

## Screen 13: Account Wallet Signers

**Route**: `/chef/account/wallet/signers`
**Components**: `<AlchemySigningDevice />` + `<SignerManagement />` (identical to investor)

**Identical layout to Investor Screen 7 (Wallet Signers)** in `docs/INVESTOR_WIREFRAMES.md`.

---

## Summary: Chef vs Investor Component Reuse

| Chef Screen | Route | Shared Component | Investor Equivalent |
|-------------|-------|-----------------|-------------------|
| Profile Details | `/chef/profile/details` | `ChefProfile` | Investor Screen 3 |
| KYC Verification | `/chef/profile/kyc` | `KycForm` | Investor Screen 4 |
| Smart Account | `/chef/wallet/smart-account` | `AlchemySmartAccount` | Investor Screen 5 |
| Personal Wallet | `/chef/wallet/personal` | `LinkExternalWallet` | Investor Screen 6 |
| Wallet Signers | `/chef/wallet/signers` | `AlchemySigningDevice` + `SignerManagement` | Investor Screen 7 |
| Bank Transfer | `/chef/bank-transfer` | `BankAccountsForm` | Investor Screen 8 |
| Identity Profile | `/chef/account/identity/profile` | `ChefProfile` | Investor Screen 3 |
| Identity KYC | `/chef/account/identity/kyc` | `KycForm` + `KycVerified` | Investor Screen 4 + extra |
| Wallet External | `/chef/account/wallet/external` | `LinkExternalWallet` | Investor Screen 6 |
| Wallet Signers (acct) | `/chef/account/wallet/signers` | `AlchemySigningDevice` + `SignerManagement` | Investor Screen 7 |

**Figma Recommendation**: Create the shared components (Profile Form, KYC Form, Smart Account, External Wallet, Signers, Bank Accounts) as Figma component instances. Then the Chef and Investor screens are just different frames using the same component instances with different sidebar shells.
