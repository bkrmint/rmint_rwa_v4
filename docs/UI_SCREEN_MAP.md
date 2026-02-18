# RMINT RWA v3 -- UI Screen Map & Navigation Flow

> **Purpose**: Complete inventory of all UI screens (built and planned), navigation flows, and architecture overview. Use this as a reference for Figma design system and to track what has been built vs. what still needs to be built.
>
> **Generated**: February 2026 | **Framework**: Next.js 14 App Router | **Auth**: Alchemy Account Kit + role-based middleware

---

## Table of Contents

1. [High-Level App Architecture](#1-high-level-app-architecture)
2. [Authentication Flow](#2-authentication-flow)
3. [Admin Dashboard Screens](#3-admin-dashboard-screens)
4. [Investor Dashboard Screens](#4-investor-dashboard-screens)
5. [Chef Dashboard Screens](#5-chef-dashboard-screens)
6. [Future Role Dashboards](#6-future-role-dashboards-planned)
7. [Feature Flows (Cross-Role)](#7-feature-flows-cross-role)
8. [Shared Components & Modals](#8-shared-components--modals)
9. [Screen Inventory Summary Table](#9-screen-inventory-summary-table)

---

## 1. High-Level App Architecture

### Route Group Structure

```mermaid
graph TB
    subgraph entryPoints [Entry Points]
        HomePage["/  Home Page"]
        AuthLogin["Auth Login Pages"]
    end

    subgraph middleware [Middleware Auth Guard]
        MW["middleware.ts<br/>Cookie: rmint-platform-role<br/>Cookie: alchemy-account-state"]
    end

    subgraph routeGroups [Route Groups]
        subgraph dashGroup ["(dashboard) -- Protected"]
            AdminRoutes["/admin/*"]
            InvestorRoutes["/investor/*"]
            ChefRoutes["/chef/*"]
        end

        subgraph featGroup ["(features) -- Protected"]
            PaymentRoute["/payment"]
            DashboardRoute["/dashboard"]
            TxHistoryRoute["/transaction-history"]
        end

        subgraph pubGroup ["(public) -- Open"]
            CampaignRoute["/campaign/:restaurantId"]
            CampaignDemo["/campaign/demo"]
            SocialShare["/campaign/social-share"]
        end
    end

    subgraph layouts [Layout Hierarchy]
        RootLayout["Root Layout<br/>src/app/layout.tsx"]
        AdminLayout["Admin Layout + Sidebar"]
        InvestorLayout["Investor Layout + Sidebar"]
        ChefLayout["Chef Layout + Sidebar"]
        PaymentLayout["Payment Layout"]
        CampaignLayout["Campaign Layout"]
    end

    HomePage --> MW
    AuthLogin --> MW
    MW -->|admin role| AdminRoutes
    MW -->|investor role| InvestorRoutes
    MW -->|chef role| ChefRoutes
    MW -->|no auth needed| pubGroup
    MW -->|authenticated| featGroup

    RootLayout --> AdminLayout
    RootLayout --> InvestorLayout
    RootLayout --> ChefLayout
    RootLayout --> PaymentLayout
    RootLayout --> CampaignLayout
```

### Role-Based Entry Points

| Role | Login URL | Post-Login Redirect |
|------|-----------|---------------------|
| Admin | `/auth/admin/login` | `/admin/profile/details` |
| Investor | `/auth/investor/login` | `/investor/profile/details` |
| Chef | `/auth/chef/login` | `/chef/profile/details` |
| Godmode | `/auth/godmode/login` | `/godmode/dashboard` (with 2FA) |

### Layout Files (9 total)

| File | Purpose |
|------|---------|
| `src/app/layout.tsx` | Root layout (providers, fonts, theme) |
| `src/app/auth/layout.tsx` | Auth pages wrapper |
| `src/app/(dashboard)/layout.tsx` | Dashboard wrapper |
| `src/app/(dashboard)/admin/layout.tsx` | Admin sidebar layout |
| `src/app/(dashboard)/investor/layout.tsx` | Investor sidebar layout |
| `src/app/(dashboard)/investor/profile/layout.tsx` | Investor profile sub-layout |
| `src/app/(dashboard)/chef/layout.tsx` | Chef sidebar layout |
| `src/app/(features)/payment/layout.tsx` | Payment flow layout |
| `src/app/(public)/campaign/[restaurantId]/layout.tsx` | Public campaign layout |

---

## 2. Authentication Flow

### Auth Flow Diagram

```mermaid
flowchart TD
    Start([User visits protected URL]) --> MW{Middleware Check}

    MW -->|Has alchemy-account-state<br/>+ rmint-platform-role| RoleCheck{Role matches<br/>URL path?}
    MW -->|Missing cookies| DetectRole{Detect role<br/>from URL path}

    DetectRole -->|"/admin/*"| AdminLogin["/auth/admin/login"]
    DetectRole -->|"/investor/*"| InvestorLogin["/auth/investor/login"]
    DetectRole -->|"/chef/*"| ChefLogin["/auth/chef/login"]
    DetectRole -->|default| InvestorLogin

    RoleCheck -->|Yes| Allow[Allow Access]
    RoleCheck -->|No - wrong role| RedirectLogin["Redirect to<br/>/auth/{actual-role}/login"]

    AdminLogin -->|Alchemy Auth| AdminAuth{Auth Success?}
    InvestorLogin -->|Alchemy Auth| InvestorAuth{Auth Success?}
    ChefLogin -->|Alchemy Auth| ChefAuth{Auth Success?}

    AdminAuth -->|Yes| AdminDash["/admin/profile/details"]
    InvestorAuth -->|Yes| InvestorDash["/investor/profile/details"]
    ChefAuth -->|Yes| ChefDash["/chef/profile/details"]
```

### Logout Flow Diagram

```mermaid
flowchart LR
    SidebarLogout["Sidebar Logout Button"] --> LogoutPage["/auth/{role}/logout"]
    LogoutPage --> ClearSession["Clear Alchemy Session<br/>+ Clear Cookies"]
    ClearSession --> LoginRedirect["Hard redirect to<br/>/auth/{role}/login"]

    GodmodeLogout["/auth/godmode/logout"] --> Countdown["8-second countdown"]
    Countdown --> GodmodeLogin["/auth/godmode/login"]
```

### Auth Screens Inventory

| Route | Screen | Status | Key Elements |
|-------|--------|--------|--------------|
| `/auth/admin/login` | Admin Login | BUILT | AuthCard, Alchemy login widget, role cookie setter |
| `/auth/admin/logout` | Admin Logout | BUILT | Logout confirmation, session clear, redirect |
| `/auth/investor/login` | Investor Login | BUILT | AuthCard, Alchemy login widget, role cookie setter |
| `/auth/investor/logout` | Investor Logout | BUILT | Logout confirmation, Cancel button (router.back), session clear |
| `/auth/chef/login` | Chef Login | BUILT | AuthCard, Alchemy login widget, role cookie setter |
| `/auth/chef/logout` | Chef Logout | BUILT | Logout confirmation, Cancel button, session clear |
| `/auth/godmode/login` | Godmode Login | BUILT | AuthCard + 2FA verification step, redirectedFrom param |
| `/auth/godmode/logout` | Godmode Logout | BUILT | 8-second countdown timer, manual redirect button |

---

## 3. Admin Dashboard Screens

### Admin Navigation Tree

The Admin role uses the God Mode sidebar (`src/components/ui/sidebar/sidebar.tsx`) which can switch between all roles. When in `admin` role view:

```mermaid
graph TB
    subgraph adminGlobal [Admin Global Navigation]
        Dashboard["Dashboard"]
        style Dashboard stroke-dasharray: 5 5

        subgraph restaurants [RESTAURANTS]
            RestPortfolio["Restaurant Portfolio<br/>BUILT"]
            OnboardNew["Onboard New Restaurant<br/>BUILT"]
        end

        subgraph usersCompliance [USERS & COMPLIANCE]
            InvestorMgmt["Investor Management"]
            PersonnelMgmt["Personnel Management"]
            KYCQueue["KYC Review Queue"]
            GlobalCompliance["Global Compliance"]
        end
        style InvestorMgmt stroke-dasharray: 5 5
        style PersonnelMgmt stroke-dasharray: 5 5
        style KYCQueue stroke-dasharray: 5 5
        style GlobalCompliance stroke-dasharray: 5 5

        subgraph rmusd [RMUSD STABLECOIN]
            RMUSDOverview["RMUSD Overview"]
            CollateralVault["Collateral Vault"]
            PriceOracles["Price Oracles"]
            StabilityModule["Stability Module"]
            RMUSDStaking["RMUSD Staking"]
        end
        style RMUSDOverview stroke-dasharray: 5 5
        style CollateralVault stroke-dasharray: 5 5
        style PriceOracles stroke-dasharray: 5 5
        style StabilityModule stroke-dasharray: 5 5
        style RMUSDStaking stroke-dasharray: 5 5

        subgraph indexFunds [INDEX FUNDS]
            RMIX["RMIX Management"]
            RMDX["RMDX Management - Future"]
        end
        style RMIX stroke-dasharray: 5 5
        style RMDX stroke-dasharray: 5 5

        subgraph system [SYSTEM]
            PlatformSettings["Platform Settings"]
            AuditLogs["Audit Logs"]
            MyProfile["My Profile"]
        end
        style PlatformSettings stroke-dasharray: 5 5
        style AuditLogs stroke-dasharray: 5 5
        style MyProfile stroke-dasharray: 5 5
    end
```

> **Legend**: Solid border = BUILT | Dashed border = PLANNED (href="#")

### Restaurant Hub Sub-Navigation

When a specific restaurant is selected (Restaurant role in God Mode sidebar):

```mermaid
graph TB
    subgraph hubNav [Restaurant Hub - /admin/restaurants/:id/]
        subgraph lifecycleCore [LIFECYCLE & CORE]
            Overview["Lifecycle Overview<br/>BUILT"]
            RMOTSettings["RMOT Settings<br/>BUILT"]
            TreasurySafe["Treasury Safe Mgmt<br/>BUILT"]
        end

        subgraph tokenOps [TOKEN OPERATIONS]
            TokenSales["Token Sales<br/>BUILT"]
            ChefVesting["Chef Vesting<br/>BUILT"]
            Payouts["Payouts & Financials<br/>BUILT"]
        end

        subgraph perfData [PERFORMANCE & DATA]
            AIPerf["AI Performance<br/>BUILT"]
            Analytics["Analytics & Reports<br/>BUILT"]
        end

        subgraph compSettings [COMPLIANCE & SETTINGS]
            ComplianceLocal["Compliance - Local<br/>BUILT"]
            RestSettings["Restaurant Settings<br/>BUILT"]
        end

        BackToAdmin["Back to Global Admin Dashboard"]
    end

    TokenSales -->|Manage specific sale| ManageSale["Token Sale Manage<br/>/token-sales/:address/manage<br/>BUILT"]
```

### Admin Restaurant Detail Pages

| Route | Screen Title | Status | Key UI Elements |
|-------|-------------|--------|-----------------|
| `/admin/restaurants/:id/overview` | Lifecycle Overview | BUILT | Overview cards (placeholder) |
| `/admin/restaurants/:id/rmot-settings` | RMOT Settings | BUILT | Token configuration settings |
| `/admin/restaurants/:id/treasury-safe` | Treasury Safe Management | BUILT | SAFEContract component: safe details, owners, balances, allocation plans |
| `/admin/restaurants/:id/treasury-allocations` | Treasury Allocations | BUILT | Allocation breakdown view |
| `/admin/restaurants/:id/token-sales` | Token Sales List | BUILT | Token sales listing (placeholder) |
| `/admin/restaurants/:id/token-sales/:addr/manage` | Manage Token Sale | BUILT | Sale management controls |
| `/admin/restaurants/:id/chef-vesting` | Chef Vesting | BUILT | Vesting schedule, claims |
| `/admin/restaurants/:id/payouts` | Payouts & Financials | BUILT | 3 cards grid: Recent Payouts, Financial Overview, Transaction History (placeholders) |
| `/admin/restaurants/:id/financials-payouts` | Financials & Payouts | BUILT | Alternate financial view |
| `/admin/restaurants/:id/ai-performance` | AI Performance | BUILT | AI performance metrics |
| `/admin/restaurants/:id/ai-performance-view` | AI Performance View | BUILT | Detailed AI analytics |
| `/admin/restaurants/:id/analytics` | Analytics & Reports | BUILT | 4 chart cards: Token Performance (Bar), Investor Growth (Line), Token Distribution (Pie), Reports |
| `/admin/restaurants/:id/compliance` | Compliance (Local) | BUILT | 3 cards: Compliance Status, Pending Requirements, Documentation (placeholders) |
| `/admin/restaurants/:id/compliance-settings` | Compliance Settings | BUILT | Compliance configuration |
| `/admin/restaurants/:id/restaurant-settings` | Restaurant Settings | BUILT | General restaurant settings |
| `/admin/restaurants/:id/settings` | Settings (Alternate) | BUILT | Settings variant |
| `/admin/restaurants/:id/safe-contract` | Safe Contract | BUILT | Safe contract details |

### Onboarding Wizard Flow

```mermaid
flowchart LR
    Portfolio["Restaurant Portfolio<br/>/admin/restaurants/portfolio"] -->|"Onboard New"| Step1

    subgraph wizard [Restaurant Onboarding Wizard]
        Step1["Step 1: Tokenization Form<br/>/admin/restaurants/onboard/step1"]
        Step2["Step 2: Review & Confirm<br/>/admin/restaurants/onboard/step2"]
        Step3["Step 3: Deployment Success<br/>/admin/restaurants/onboard/step3"]
    end

    Step1 -->|"Proceed to Review"| Step2
    Step2 -->|"Edit" links| Step1
    Step2 -->|"Deploy"| Step3

    Step3 -->|"View All Restaurants"| Portfolio
    Step3 -->|"Go to Restaurant Hub"| Hub["Restaurant Hub<br/>/admin/restaurants/:id"]
```

**Step 1 -- Tokenization Form**: Multi-card form with sections for Restaurant & Token Core Details, Treasury Safe Setup, Initial Token Sale Configuration

**Step 2 -- Review & Confirm**: ReviewSectionCard components displaying all entered data with "Edit" links back to Step 1, plus Deploy button

**Step 3 -- Deployment Success**: Success icon, contract address cards (Token Contract, Safe Contract, Sale Contract), links to blockchain explorer, navigation to manage the new restaurant

### Admin Portfolio Page

| Route | Screen Title | Status | Key UI Elements |
|-------|-------------|--------|-----------------|
| `/admin/restaurants/portfolio` | Restaurant Portfolio | BUILT | Search input, status filter dropdown, health score filter, restaurant listing table with progress bars, badges, Manage Hub buttons, pagination |
| `/admin/restaurants/onboard` | Onboard Entry | BUILT | Onboarding entry/redirect |
| `/admin/restaurants/onboard/step1` | Tokenization Form | BUILT | Multi-section wizard form (AdminQuickTokenizeWizardPage) |
| `/admin/restaurants/onboard/step2` | Review & Confirm | BUILT | ReviewSectionCard components, Deploy button |
| `/admin/restaurants/onboard/step3` | Deployment Success | BUILT | Success card, contract cards with addresses, explorer links, nav buttons |

---

## 4. Investor Dashboard Screens

### Investor Navigation Tree

The Investor sidebar (`src/components/ui/sidebar/investor-sidebar.tsx`) has a Portfolio Context Selector at the top and the following sections:

```mermaid
graph TB
    subgraph investorNav [Investor Dashboard Navigation]
        PortfolioSelector["Portfolio Context Selector<br/>Current Portfolio: Main Portfolio<br/>Switch button"]

        PortDash["Portfolio Dashboard<br/>/investor/dashboard"]
        style PortDash stroke-dasharray: 5 5

        subgraph investments [INVESTMENTS]
            Opportunities["Investment Opportunities<br/>/investor/opportunities"]
            MyPortfolio["My Portfolio<br/>/investor/portfolio"]
            Returns["Returns & Performance<br/>/investor/returns"]
        end
        style Opportunities stroke-dasharray: 5 5
        style Returns stroke-dasharray: 5 5

        subgraph financials [FINANCIALS]
            TxHistory["Transaction History<br/>/investor/transactions"]
            Dividends["Dividends<br/>/investor/dividends"]
            TaxDocs["Tax Documents<br/>/investor/tax-documents"]
        end
        style TxHistory stroke-dasharray: 5 5
        style Dividends stroke-dasharray: 5 5
        style TaxDocs stroke-dasharray: 5 5

        subgraph analytics [ANALYTICS]
            MarketInsights["Market Insights<br/>/investor/market-insights"]
            PortAnalysis["Portfolio Analysis<br/>/investor/portfolio-analysis"]
        end
        style MarketInsights stroke-dasharray: 5 5
        style PortAnalysis stroke-dasharray: 5 5

        subgraph myAccount [MY ACCOUNT]
            subgraph profile [My Profile & KYC]
                ProfileDetails["Profile Details<br/>BUILT"]
                KYCVerification["KYC Verification<br/>BUILT"]
                BankTransfer["Bank Transfer<br/>BUILT"]
            end

            subgraph wallet [My On-Chain Wallet]
                SmartAccount["Smart Account<br/>BUILT"]
                SigningDevice["Signing Device<br/>BUILT"]
                PersonalWallet["Personal Wallet<br/>BUILT"]
            end
        end

        subgraph general [GENERAL]
            SwitchPortfolio["Switch Portfolio View<br/>/investor/switch-portfolio"]
            Settings["Settings<br/>/investor/settings"]
        end
        style SwitchPortfolio stroke-dasharray: 5 5
        style Settings stroke-dasharray: 5 5
    end
```

> **Legend**: Solid border = BUILT | Dashed border = PLANNED (href="#" or no page.tsx)

### Additional Investor Sidebar (God Mode View)

The God Mode sidebar for investor role also includes an **RMUSD ACCOUNT** section:

| Sidebar Item | Route | Status |
|-------------|-------|--------|
| RMUSD Balance & History | `/investor/rmusd-account` | PLANNED |
| Exchange USD for RMUSD | `/investor/acquire-rmusd` | PLANNED |
| Borrow RMUSD | `/investor/borrow-rmusd` | PLANNED |
| Stake RMUSD | `/investor/stake-rmusd` | PLANNED |

And an **INVESTMENTS** section with:

| Sidebar Item | Route | Status |
|-------------|-------|--------|
| Browse Projects | `/investor/browse` | BUILT |
| My Portfolio | `/investor/portfolio` | BUILT (mapped to `/investor/myportfolio`) |
| Revenue Claims | `/investor/claims` | PLANNED |
| Investment History | `/investor/history` | PLANNED |

### Built Investor Screen Details

| Route | Screen Title | Key UI Elements |
|-------|-------------|-----------------|
| `/investor/browse` | Browse Investment Opportunities | OrnateInvestmentCard, DigitalAssetContainer, TokenContainer, SignupContainer, FinancialProjectionContainer, ProceedToInvest button |
| `/investor/myportfolio` | My Portfolio | OrnatePortfolioCard, PortfolioHeaderContainer, TokenLifecycleTabs |
| `/investor/invest/:offeringId` | Investment Detail | Dynamic offering detail page |
| `/investor/profile` | Profile Landing | Profile overview / redirect |
| `/investor/profile/details` | Profile Details | Form (react-hook-form): name, email, phone inputs, communication preference checkboxes, 3 Card sections, Edit/Save/Verify buttons |
| `/investor/profile/kyc` | KYC Verification | Multi-section KYC form: text/email/phone/date/SSN inputs, webcam selfie capture, document file uploads, 3 Card sections, Take Photo/Retake/Upload/Submit buttons |
| `/investor/wallet/smart-account` | Smart Account Overview | AlchemySmartAccount component: 3 Card sections, token balances table, status badges, Copy/External Link buttons, feature checklist |
| `/investor/wallet/personal` | Personal Wallet | Wallet address display, balance info |
| `/investor/wallet/signers` | Wallet Signers | Signer management, device list |
| `/investor/bank-accounts` | Bank Accounts | 2 tables (linked accounts + deposit activity), 3 Card sections, Link New Account button, status badges, info alert |
| `/investor/bank-transfer` | Bank Transfer | BankAccountsForm component: transfer form |
| `/investor/banking/link` | Link Bank Account | StripeForm component: Stripe bank linking integration |

### Investor Key Flows

```mermaid
flowchart TD
    Login["Investor Login"] --> ProfileDetails["Profile Details"]
    ProfileDetails --> KYC["Complete KYC"]
    KYC --> LinkBank["Link Bank Account"]
    LinkBank --> Browse["Browse Opportunities"]
    Browse -->|Select offering| InvestDetail["Investment Detail<br/>/invest/:offeringId"]
    InvestDetail -->|Invest| Payment["Payment Flow<br/>/payment"]
    Payment -->|Success| Portfolio["My Portfolio"]
    Portfolio --> TxHistory["Transaction History"]
```

---

## 5. Chef Dashboard Screens

### Chef Navigation Tree

The Chef sidebar (`src/components/ui/sidebar/chef-sidebar.tsx`) has a Restaurant Context Selector at the top:

```mermaid
graph TB
    subgraph chefNav [Chef Dashboard Navigation]
        RestSelector["Restaurant Context Selector<br/>Current Restaurant: Pasta Palace NYC<br/>Switch button"]

        RestDash["Restaurant Dashboard"]
        style RestDash stroke-dasharray: 5 5

        subgraph chefFinancials [FINANCIALS]
            ReportFin["Report Financials"]
            PastReports["View Past Reports"]
            DistHistory["Distribution History"]
        end
        style ReportFin stroke-dasharray: 5 5
        style PastReports stroke-dasharray: 5 5
        style DistHistory stroke-dasharray: 5 5

        subgraph equity ["MY EQUITY (PASTA PALACE NYC)"]
            VestingStatus["Vesting Status"]
            ClaimRMOTs["Claim Vested RMOTs"]
            ClaimDividends["Claim Dividends"]
        end
        style VestingStatus stroke-dasharray: 5 5
        style ClaimRMOTs stroke-dasharray: 5 5
        style ClaimDividends stroke-dasharray: 5 5

        subgraph aiOps ["OPERATIONS (AI-POWERED)"]
            PerfInsights["Performance Insights"]
            Recommendations["Recommendations"]
        end
        style PerfInsights stroke-dasharray: 5 5
        style Recommendations stroke-dasharray: 5 5

        subgraph chefAccount [MY ACCOUNT]
            subgraph chefProfile [My Profile & KYC]
                ChefProfileDetails["Profile Details<br/>BUILT"]
                ChefKYC["KYC Verification<br/>BUILT"]
                ChefBankTransfer["Bank Transfer<br/>BUILT"]
            end

            subgraph chefWallet [My On-Chain Wallet]
                ChefSmartAccount["Smart Account<br/>BUILT"]
                ChefSigningDevice["Signing Device<br/>BUILT"]
                ChefPersonalWallet["Personal Wallet<br/>BUILT"]
            end
        end

        subgraph chefGeneral [GENERAL]
            SwitchRest["Switch Restaurant View"]
            ChefSettings["Settings"]
        end
        style SwitchRest stroke-dasharray: 5 5
        style ChefSettings stroke-dasharray: 5 5
    end
```

> **Legend**: Solid border = BUILT | Dashed border = PLANNED (href="#")

### Built Chef Screen Details

| Route | Screen Title | Status | Key UI Elements |
|-------|-------------|--------|-----------------|
| `/chef/:restaurantId` | Chef Restaurant Dashboard | BUILT | Restaurant-specific dashboard (placeholder) |
| `/chef/profile/details` | Profile Details | BUILT | Profile form similar to investor |
| `/chef/profile/kyc` | KYC Verification | BUILT | KYC form similar to investor |
| `/chef/wallet/smart-account` | Smart Account | BUILT | Smart account overview |
| `/chef/wallet/personal` | Personal Wallet | BUILT | Personal wallet display |
| `/chef/wallet/signers` | Wallet Signers | BUILT | Signer management |
| `/chef/bank-transfer` | Bank Transfer | BUILT | BankAccountsForm component |
| `/chef/account/identity` | Identity Page | BUILT | Redirects to profile/details |
| `/chef/account/identity/profile` | Identity Profile | BUILT | Chef identity profile |
| `/chef/account/identity/kyc` | Identity KYC | BUILT | Chef identity KYC |
| `/chef/account/wallet/overview` | Wallet Overview | BUILT | Wallet overview |
| `/chef/account/wallet/external` | External Wallet | BUILT | External wallet management |
| `/chef/account/wallet/signers` | Account Wallet Signers | BUILT | Signers management |

### Chef Planned Screens (Not Built)

| Sidebar Item | Expected Route | Description |
|-------------|---------------|-------------|
| Restaurant Dashboard | `/chef/dashboard` | Main restaurant overview with KPIs |
| Report Financials | `/chef/report-financials` | Submit financial reports |
| View Past Reports | `/chef/past-reports` | Historical financial reports |
| Distribution History | `/chef/distribution-history` | Revenue distribution records |
| Vesting Status | `/chef/vesting-status` | Token vesting schedule view |
| Claim Vested RMOTs | `/chef/claim-rmots` | Claim vested restaurant tokens |
| Claim Dividends | `/chef/claim-dividends` | Claim dividend payouts |
| Performance Insights | `/chef/performance-insights` | AI-powered operational analytics |
| Recommendations | `/chef/recommendations` | AI-generated improvement suggestions |
| Switch Restaurant | `/chef/switch-restaurant` | Restaurant context switcher |
| Settings | `/chef/settings` | Chef account settings |

---

## 6. Future Role Dashboards (PLANNED)

These roles exist in the God Mode sidebar (`src/components/ui/sidebar/sidebar.tsx`) but have **zero built screens** -- all links point to `#`.

### 6.1 Compliance Officer Role

```mermaid
graph TB
    subgraph complianceNav [Compliance Officer Dashboard -- ALL PLANNED]
        CompDash["Dashboard"]

        subgraph kycAml [KYC/AML]
            KYCReviewQueue["KYC Review Queue"]
            SearchUsersKYC["Search Users/KYC"]
            ManageKYCTiers["Manage KYC Tiers & Rules"]
        end

        subgraph monitoring [MONITORING & REPORTING]
            TxMonitoring["Transaction Monitoring"]
            CompReports["Generate Compliance Reports"]
            AuditTrails["Audit Trails"]
        end

        subgraph whitelists [WHITELISTS]
            GlobalWhitelist["Global Whitelist/Blacklist"]
            RestWhitelists["Oversee Restaurant Sale Whitelists"]
        end

        subgraph regulatory [REGULATORY]
            RegUpdates["Regulatory Updates Log"]
            PlatPolicies["Platform Policies"]
        end

        subgraph compAccount [ACCOUNT]
            CompProfile["My Profile"]
        end
    end
```

**Total Planned Screens**: 11

### 6.2 Legal Role

```mermaid
graph TB
    subgraph legalNav [Legal Dashboard -- ALL PLANNED]
        LegalDash["Dashboard"]

        subgraph docsContracts [DOCUMENTS & CONTRACTS]
            DocRepo["Document Repository"]
            ContractReview["Contract Review Queue"]
            RegFilings["Regulatory Filings Tracker"]
        end

        subgraph legalAccount [ACCOUNT]
            LegalProfile["My Profile"]
        end
    end
```

**Total Planned Screens**: 5

### 6.3 Auditor Role

```mermaid
graph TB
    subgraph auditorNav [Auditor Dashboard -- ALL PLANNED]
        AuditorDash["Dashboard"]

        subgraph finAudit [FINANCIAL AUDIT]
            FinReports["Access Financial Reports"]
            TxVerification["Transaction Verification"]
            AuditTrail["Revenue/Distribution Audit Trail"]
            CollateralAudit["Collateral Vault Audit"]
        end

        subgraph audReporting [REPORTING]
            GenAuditReports["Generate Audit Reports"]
        end

        subgraph audAccount [ACCOUNT]
            AuditorProfile["My Profile"]
        end
    end
```

**Total Planned Screens**: 7

### 6.4 AI Engine Role

```mermaid
graph TB
    subgraph aiNav [AI Engine Dashboard -- ALL PLANNED]
        AIDash["Global AI Dashboard"]

        subgraph aiPortfolio [RESTAURANT PORTFOLIO]
            ManagedRest["Managed Restaurants"]
        end

        AIRestSelector["Selected Restaurant:<br/>Pasta Palace NYC"]

        subgraph perRestDetail [PER-RESTAURANT DETAIL]
            OpAnalytics["Operational Analytics"]
            RiskMgmt["Risk Management View"]
            OptControls["Optimization Controls"]
            DataOracle["Data Oracle Submissions"]
        end

        subgraph aiFinEquity [FINANCIALS & EQUITY]
            AIEquity["AI Equity Holdings"]
            AIDividends["Dividend Claims"]
        end

        subgraph aiSystem [SYSTEM]
            ModelMgmt["AI Model Management"]
            APIKeys["API Keys & Integrations"]
            AIProfile["My Profile"]
        end
    end
```

**Total Planned Screens**: 11

### Summary of Future Roles

| Role | Total Planned Screens | Key Capability Areas |
|------|----------------------|---------------------|
| Compliance | 11 | KYC/AML, transaction monitoring, whitelists, regulatory |
| Legal | 5 | Document management, contract review, regulatory filings |
| Auditor | 7 | Financial auditing, transaction verification, vault auditing |
| AI Engine | 11 | Restaurant analytics, risk management, optimization, data oracles |
| **Total** | **34** | |

---

## 7. Feature Flows (Cross-Role)

### 7.1 Payment Flow

The payment flow is orchestrated by `PaymentFlowOrchestrator.tsx` with a state machine driven by Jotai atoms.

```mermaid
flowchart TD
    Start([User initiates payment]) --> EnterAmount

    EnterAmount["ENTER_AMOUNT<br/>PaymentForm<br/>- Amount input<br/>- Payment method selection<br/>- Bank / Crypto / Stablecoin"]

    EnterAmount -->|Bank selected| BankDetails
    EnterAmount -->|Crypto selected| CryptoReview

    subgraph bankPath [Bank Payment Path]
        BankDetails["BANK_DETAILS<br/>BankDetailsStep<br/>- Bank account selection<br/>- Account details form"]
        BankAuthReview["BANK_AUTHORIZATION_REVIEW<br/>BankAuthorizationReviewStep<br/>- Review bank authorization<br/>- Confirm transfer"]
        BankSuccess["BANK_PAYMENT_SUCCESS<br/>BankPaymentSuccessStep<br/>- Success confirmation"]
        BankFailed["BANK_PAYMENT_FAILED<br/>BankPaymentFailedStep<br/>- Error details<br/>- Retry option"]
    end

    BankDetails --> BankAuthReview
    BankAuthReview -->|Success| BankSuccess
    BankAuthReview -->|Failed| BankFailed
    BankFailed -->|Retry| EnterAmount

    subgraph cryptoPath [Crypto Payment Path]
        CryptoReview["CRYPTO_REVIEW_PAYMENT<br/>CryptoReviewPaymentStep<br/>- Wallet connection<br/>- Token selection<br/>- Review transaction"]
        CryptoRejected["CRYPTO_PAYMENT_REJECTED<br/>CryptoPaymentRejectedStep<br/>- User rejected in wallet"]
        CryptoFailed["CRYPTO_PAYMENT_FAILED<br/>CryptoPaymentFailedStep<br/>- Transaction failed<br/>- Error details"]
    end

    CryptoReview -->|User rejected| CryptoRejected
    CryptoReview -->|Tx failed| CryptoFailed
    CryptoReview -->|Success| Outcome
    CryptoRejected -->|Retry| EnterAmount
    CryptoFailed -->|Retry| EnterAmount

    BankSuccess --> Outcome
    Outcome["PAYMENT_OUTCOME<br/>PaymentOutcomeStep<br/>- Final confirmation<br/>- Go to Dashboard link"]

    Outcome -->|Navigate| Dashboard["/dashboard"]
```

**Payment Steps (9 total)**:

| Step Key | Component | Description |
|----------|-----------|-------------|
| `ENTER_AMOUNT` | PaymentForm | Amount input, method selection (bank/crypto/stablecoin), bank account or wallet provider radio groups |
| `BANK_DETAILS` | BankDetailsStep | Bank account selection, account details |
| `BANK_AUTHORIZATION_REVIEW` | BankAuthorizationReviewStep | Authorize the bank transfer |
| `BANK_PAYMENT_SUCCESS` | BankPaymentSuccessStep | Bank payment succeeded |
| `BANK_PAYMENT_FAILED` | BankPaymentFailedStep | Bank payment error with retry |
| `CRYPTO_REVIEW_PAYMENT` | CryptoReviewPaymentStep | Review crypto transaction details |
| `CRYPTO_PAYMENT_REJECTED` | CryptoPaymentRejectedStep | User rejected wallet signature |
| `CRYPTO_PAYMENT_FAILED` | CryptoPaymentFailedStep | Blockchain transaction failed |
| `PAYMENT_OUTCOME` | PaymentOutcomeStep | Final success view with dashboard link |

### 7.2 Transaction History

| Route | Screen | Status | Key Elements |
|-------|--------|--------|--------------|
| `/transaction-history` | Transaction History | BUILT | TransactionTable component with column filters, sortable headers, paginated rows |

### 7.3 Features Dashboard

| Route | Screen | Status | Key Elements |
|-------|--------|--------|--------------|
| `/dashboard` | Main Dashboard | BUILT | DashboardWidgets component |

### 7.4 Public Campaign Pages

```mermaid
flowchart LR
    CampaignPage["/campaign/:restaurantId<br/>BUILT"] --> SocialSharePage["/campaign/social-share<br/>BUILT"]
    DemoPage["/campaign/demo<br/>BUILT"]
    NotFound["404 Not Found<br/>BUILT"]
```

| Route | Screen | Status | Key Elements |
|-------|--------|--------|--------------|
| `/campaign/:restaurantId` | Public Campaign Page | BUILT | HeroSection (image, token info), RestaurantProfile, InvestmentProposition, BusinessFinancialSection, FAQSection, SocialShare card |
| `/campaign/demo` | Campaign Demo | BUILT | Demo version of campaign page |
| `/campaign/social-share` | Social Share | BUILT | Social media sharing cards |
| `/campaign/:restaurantId` (404) | Not Found | BUILT | 404 with link back to `/invest` |

---

## 8. Shared Components & Modals

### Sidebar Variants

| Component | File | Used By | Features |
|-----------|------|---------|----------|
| God Mode Sidebar | `sidebar.tsx` | Admin dashboard | Role switcher dropdown (9 roles), collapsible, role-specific nav sections |
| Investor Sidebar | `investor-sidebar.tsx` | Investor dashboard | Portfolio context selector, section groups, sub-items for Profile & Wallet |
| Chef Sidebar | `chef-sidebar.tsx` | Chef dashboard | Restaurant context selector, section groups, sub-items for Profile & Wallet |
| Sidebar Rail (Admin) | `sidebar-rail.tsx` | Admin collapsed view | Icon-only collapsed sidebar |
| Investor Sidebar Rail | `investor-sidebar-rail.tsx` | Investor collapsed | Icon-only collapsed sidebar |
| Chef Sidebar Rail | `chef-sidebar-rail.tsx` | Chef collapsed | Icon-only collapsed sidebar |

### Modals & Dialogs

| Component | File | Trigger | Content |
|-----------|------|---------|---------|
| MFA Setup Modal | `MfaSetupModal.tsx` | Godmode login flow | QR code display, setup key, verification code input, multi-step setup |
| Base Dialog | `dialog.tsx` | Various | Radix UI Dialog: overlay, close button, title, description, content |

### Navigation Components

| Component | File | Description |
|-----------|------|-------------|
| Breadcrumb Provider | `breadcrumb-provider.tsx` | Route-based breadcrumb with predefined path mappings |
| SidebarItem | `sidebar-item.tsx` | Individual nav item with icon, title, active state, sub-items |
| SidebarSection | `sidebar-section.tsx` | Collapsible nav section with title |

### Shared UI Patterns

- **Card-based layouts**: Most screens use shadcn/ui Card components in grid layouts (1-4 columns)
- **Form pattern**: react-hook-form with shadcn/ui Form, Input, Select, Checkbox components
- **Table pattern**: shadcn/ui Table with sortable headers, badges for status, action buttons
- **Loading states**: Loader component, skeleton placeholders
- **Status badges**: Badge component with variant colors for different states
- **Alert/Info boxes**: Alert component for important notices

---

## 9. Screen Inventory Summary Table

### Legend

- **BUILT** = Page file (`page.tsx`) exists with implemented UI
- **PLANNED** = Sidebar nav item exists but links to `#` or no page file exists
- **PLACEHOLDER** = Page file exists but contains minimal/skeleton content

### Authentication Screens (8 Built)

| # | Route | Title | Role | Status | Key UI Elements |
|---|-------|-------|------|--------|-----------------|
| 1 | `/auth/admin/login` | Admin Login | Admin | BUILT | AuthCard, Alchemy auth widget |
| 2 | `/auth/admin/logout` | Admin Logout | Admin | BUILT | Logout confirmation, redirect |
| 3 | `/auth/investor/login` | Investor Login | Investor | BUILT | AuthCard, Alchemy auth widget |
| 4 | `/auth/investor/logout` | Investor Logout | Investor | BUILT | Logout confirmation, Cancel, redirect |
| 5 | `/auth/chef/login` | Chef Login | Chef | BUILT | AuthCard, Alchemy auth widget |
| 6 | `/auth/chef/logout` | Chef Logout | Chef | BUILT | Logout confirmation, Cancel, redirect |
| 7 | `/auth/godmode/login` | Godmode Login | Godmode | BUILT | AuthCard, 2FA verification, redirect |
| 8 | `/auth/godmode/logout` | Godmode Logout | Godmode | BUILT | Countdown timer, redirect button |

### Admin Screens (28 Built, 15 Planned)

| # | Route | Title | Status | Key UI Elements |
|---|-------|-------|--------|-----------------|
| 9 | `/admin/restaurants/portfolio` | Restaurant Portfolio | BUILT | Search, filters, restaurant table, progress bars, badges, pagination |
| 10 | `/admin/restaurants/onboard` | Onboard Entry | BUILT | Entry point/redirect |
| 11 | `/admin/restaurants/onboard/step1` | Tokenization Form | BUILT | Multi-section wizard form: Restaurant & Token Details, Treasury Safe Setup, Token Sale Config |
| 12 | `/admin/restaurants/onboard/step2` | Review & Confirm | BUILT | ReviewSectionCard components, Edit links, Deploy button |
| 13 | `/admin/restaurants/onboard/step3` | Deployment Success | BUILT | Success icon, contract address cards, explorer links, navigation |
| 14 | `/admin/restaurants/:id/overview` | Lifecycle Overview | BUILT | Overview cards (placeholder) |
| 15 | `/admin/restaurants/:id/rmot-settings` | RMOT Settings | BUILT | Token configuration |
| 16 | `/admin/restaurants/:id/treasury-safe` | Treasury Safe | BUILT | SAFEContract: safe details, owners, balances, allocations |
| 17 | `/admin/restaurants/:id/treasury-allocations` | Treasury Allocations | BUILT | Allocation breakdown |
| 18 | `/admin/restaurants/:id/token-sales` | Token Sales | BUILT | Token sales list (placeholder) |
| 19 | `/admin/restaurants/:id/token-sales/:addr/manage` | Manage Token Sale | BUILT | Sale management controls |
| 20 | `/admin/restaurants/:id/chef-vesting` | Chef Vesting | BUILT | Vesting schedule |
| 21 | `/admin/restaurants/:id/payouts` | Payouts & Financials | BUILT | 3-card grid: payouts, overview, history |
| 22 | `/admin/restaurants/:id/financials-payouts` | Financials & Payouts | BUILT | Financial operations |
| 23 | `/admin/restaurants/:id/ai-performance` | AI Performance | BUILT | AI performance metrics |
| 24 | `/admin/restaurants/:id/ai-performance-view` | AI Performance View | BUILT | Detailed AI analytics |
| 25 | `/admin/restaurants/:id/analytics` | Analytics & Reports | BUILT | 4-card grid: bar/line/pie charts, reports |
| 26 | `/admin/restaurants/:id/compliance` | Compliance (Local) | BUILT | 3-card grid: status, pending, docs |
| 27 | `/admin/restaurants/:id/compliance-settings` | Compliance Settings | BUILT | Compliance config |
| 28 | `/admin/restaurants/:id/restaurant-settings` | Restaurant Settings | BUILT | Restaurant config |
| 29 | `/admin/restaurants/:id/settings` | Settings (Alt) | BUILT | Settings variant |
| 30 | `/admin/restaurants/:id/safe-contract` | Safe Contract | BUILT | Safe contract details |
| 31 | `/admin` | Admin Dashboard | PLANNED | Global admin dashboard |
| 32 | `/admin/investors` | Investor Management | PLANNED | User management for investors |
| 33 | `/admin/personnel` | Personnel Management | PLANNED | Staff/personnel management |
| 34 | `/admin/kyc-review` | KYC Review Queue | PLANNED | Queue of pending KYC reviews |
| 35 | `/admin/global-compliance` | Global Compliance | PLANNED | Platform-wide compliance |
| 36 | `/admin/rmusd-overview` | RMUSD Overview | PLANNED | Stablecoin dashboard |
| 37 | `/admin/collateral-vault` | Collateral Vault | PLANNED | Vault management |
| 38 | `/admin/price-oracles` | Price Oracles | PLANNED | Oracle configuration |
| 39 | `/admin/stability-module` | Stability Module | PLANNED | Stablecoin stability |
| 40 | `/admin/rmusd-staking` | RMUSD Staking | PLANNED | Staking management |
| 41 | `/admin/rmix-management` | RMIX Management | PLANNED | Index fund management |
| 42 | `/admin/rmdx-management` | RMDX Management | PLANNED | Future index fund |
| 43 | `/admin/platform-settings` | Platform Settings | PLANNED | Global settings |
| 44 | `/admin/audit-logs` | Audit Logs | PLANNED | System audit logs |
| 45 | `/admin/profile` | Admin Profile | PLANNED | Admin profile page |

### Investor Screens (12 Built, 16 Planned)

| # | Route | Title | Status | Key UI Elements |
|---|-------|-------|--------|-----------------|
| 46 | `/investor/browse` | Browse Opportunities | BUILT | OrnateInvestmentCard, token containers, financial projections |
| 47 | `/investor/myportfolio` | My Portfolio | BUILT | OrnatePortfolioCard, portfolio header, TokenLifecycleTabs |
| 48 | `/investor/invest/:offeringId` | Investment Detail | BUILT | Offering detail (dynamic) |
| 49 | `/investor/profile` | Profile Landing | BUILT | Profile overview/redirect |
| 50 | `/investor/profile/details` | Profile Details | BUILT | Form: name/email/phone, communication prefs, 3 cards |
| 51 | `/investor/profile/kyc` | KYC Verification | BUILT | Multi-section form: identity inputs, webcam selfie, doc uploads |
| 52 | `/investor/wallet/smart-account` | Smart Account | BUILT | 3 cards, token table, badges, feature list |
| 53 | `/investor/wallet/personal` | Personal Wallet | BUILT | Wallet address, balances |
| 54 | `/investor/wallet/signers` | Wallet Signers | BUILT | Signer/device management |
| 55 | `/investor/bank-accounts` | Bank Accounts | BUILT | 2 tables, 3 cards, Link Account button, badges |
| 56 | `/investor/bank-transfer` | Bank Transfer | BUILT | BankAccountsForm transfer form |
| 57 | `/investor/banking/link` | Link Bank Account | BUILT | StripeForm Stripe integration |
| 58 | `/investor/dashboard` | Portfolio Dashboard | PLANNED | Main investor dashboard |
| 59 | `/investor/opportunities` | Investment Opportunities | PLANNED | Opportunities listing |
| 60 | `/investor/returns` | Returns & Performance | PLANNED | Returns analytics |
| 61 | `/investor/transactions` | Transaction History | PLANNED | Transaction list |
| 62 | `/investor/dividends` | Dividends | PLANNED | Dividend history |
| 63 | `/investor/tax-documents` | Tax Documents | PLANNED | Tax document downloads |
| 64 | `/investor/market-insights` | Market Insights | PLANNED | Market analytics |
| 65 | `/investor/portfolio-analysis` | Portfolio Analysis | PLANNED | AI-driven analysis |
| 66 | `/investor/rmusd-account` | RMUSD Account | PLANNED | RMUSD balance & history |
| 67 | `/investor/acquire-rmusd` | Exchange USD for RMUSD | PLANNED | Stablecoin exchange |
| 68 | `/investor/borrow-rmusd` | Borrow RMUSD | PLANNED | DeFi lending |
| 69 | `/investor/stake-rmusd` | Stake RMUSD | PLANNED | Stablecoin staking |
| 70 | `/investor/claims` | Revenue Claims | PLANNED | Revenue claim portal |
| 71 | `/investor/history` | Investment History | PLANNED | Historical investments |
| 72 | `/investor/switch-portfolio` | Switch Portfolio | PLANNED | Portfolio switcher |
| 73 | `/investor/settings` | Settings | PLANNED | Account settings |

### Chef Screens (13 Built, 11 Planned)

| # | Route | Title | Status | Key UI Elements |
|---|-------|-------|--------|-----------------|
| 74 | `/chef/:restaurantId` | Restaurant Dashboard | BUILT | Restaurant-specific (placeholder) |
| 75 | `/chef/profile/details` | Profile Details | BUILT | Profile form |
| 76 | `/chef/profile/kyc` | KYC Verification | BUILT | KYC form |
| 77 | `/chef/wallet/smart-account` | Smart Account | BUILT | Smart account overview |
| 78 | `/chef/wallet/personal` | Personal Wallet | BUILT | Wallet display |
| 79 | `/chef/wallet/signers` | Wallet Signers | BUILT | Signer management |
| 80 | `/chef/bank-transfer` | Bank Transfer | BUILT | BankAccountsForm |
| 81 | `/chef/account/identity` | Identity (Redirect) | BUILT | Redirects to profile/details |
| 82 | `/chef/account/identity/profile` | Identity Profile | BUILT | Identity profile form |
| 83 | `/chef/account/identity/kyc` | Identity KYC | BUILT | Identity KYC form |
| 84 | `/chef/account/wallet/overview` | Wallet Overview | BUILT | Wallet overview |
| 85 | `/chef/account/wallet/external` | External Wallet | BUILT | External wallet management |
| 86 | `/chef/account/wallet/signers` | Account Signers | BUILT | Signers management |
| 87 | `/chef/dashboard` | Restaurant Dashboard | PLANNED | Main restaurant KPI dashboard |
| 88 | `/chef/report-financials` | Report Financials | PLANNED | Submit financial reports |
| 89 | `/chef/past-reports` | Past Reports | PLANNED | Report history |
| 90 | `/chef/distribution-history` | Distribution History | PLANNED | Revenue distributions |
| 91 | `/chef/vesting-status` | Vesting Status | PLANNED | Token vesting timeline |
| 92 | `/chef/claim-rmots` | Claim RMOTs | PLANNED | Claim vested tokens |
| 93 | `/chef/claim-dividends` | Claim Dividends | PLANNED | Claim dividends |
| 94 | `/chef/performance-insights` | Performance Insights | PLANNED | AI analytics |
| 95 | `/chef/recommendations` | Recommendations | PLANNED | AI suggestions |
| 96 | `/chef/switch-restaurant` | Switch Restaurant | PLANNED | Restaurant switcher |
| 97 | `/chef/settings` | Settings | PLANNED | Account settings |

### Feature Screens (3 Built)

| # | Route | Title | Status | Key UI Elements |
|---|-------|-------|--------|-----------------|
| 98 | `/dashboard` | Main Dashboard | BUILT | DashboardWidgets component |
| 99 | `/payment` | Payment Flow | BUILT | PaymentFlowOrchestrator: 9-step state machine |
| 100 | `/transaction-history` | Transaction History | BUILT | TransactionTable with filters, pagination |

### Public Screens (3 Built)

| # | Route | Title | Status | Key UI Elements |
|---|-------|-------|--------|-----------------|
| 101 | `/campaign/:restaurantId` | Public Campaign | BUILT | Hero, restaurant profile, investment proposition, financials, FAQ, social share |
| 102 | `/campaign/demo` | Campaign Demo | BUILT | Demo campaign page |
| 103 | `/campaign/social-share` | Social Share | BUILT | Social sharing cards |

### Compliance Screens (0 Built, 11 Planned)

| # | Route | Title | Status |
|---|-------|-------|--------|
| 104 | `/compliance/dashboard` | Dashboard | PLANNED |
| 105 | `/compliance/kyc-review-queue` | KYC Review Queue | PLANNED |
| 106 | `/compliance/search-kyc` | Search Users/KYC | PLANNED |
| 107 | `/compliance/kyc-tiers` | Manage KYC Tiers & Rules | PLANNED |
| 108 | `/compliance/transaction-monitoring` | Transaction Monitoring | PLANNED |
| 109 | `/compliance/generate-reports` | Compliance Reports | PLANNED |
| 110 | `/compliance/audit-trails` | Audit Trails | PLANNED |
| 111 | `/compliance/global-whitelist` | Global Whitelist/Blacklist | PLANNED |
| 112 | `/compliance/restaurant-whitelists` | Restaurant Sale Whitelists | PLANNED |
| 113 | `/compliance/regulatory-updates` | Regulatory Updates Log | PLANNED |
| 114 | `/compliance/platform-policies` | Platform Policies | PLANNED |

### Legal Screens (0 Built, 5 Planned)

| # | Route | Title | Status |
|---|-------|-------|--------|
| 115 | `/legal/dashboard` | Dashboard | PLANNED |
| 116 | `/legal/document-repository` | Document Repository | PLANNED |
| 117 | `/legal/contract-review` | Contract Review Queue | PLANNED |
| 118 | `/legal/regulatory-filings` | Regulatory Filings Tracker | PLANNED |
| 119 | `/legal/profile` | My Profile | PLANNED |

### Auditor Screens (0 Built, 7 Planned)

| # | Route | Title | Status |
|---|-------|-------|--------|
| 120 | `/auditor/dashboard` | Dashboard | PLANNED |
| 121 | `/auditor/financial-reports` | Financial Reports | PLANNED |
| 122 | `/auditor/transaction-verification` | Transaction Verification | PLANNED |
| 123 | `/auditor/audit-trail` | Revenue/Distribution Audit Trail | PLANNED |
| 124 | `/auditor/collateral-vault` | Collateral Vault Audit | PLANNED |
| 125 | `/auditor/generate-reports` | Generate Audit Reports | PLANNED |
| 126 | `/auditor/profile` | My Profile | PLANNED |

### AI Engine Screens (0 Built, 11 Planned)

| # | Route | Title | Status |
|---|-------|-------|--------|
| 127 | `/ai/dashboard` | Global AI Dashboard | PLANNED |
| 128 | `/ai/managed-restaurants` | Managed Restaurants | PLANNED |
| 129 | `/ai/restaurant/operational-analytics` | Operational Analytics | PLANNED |
| 130 | `/ai/restaurant/risk-management` | Risk Management View | PLANNED |
| 131 | `/ai/restaurant/optimization-controls` | Optimization Controls | PLANNED |
| 132 | `/ai/restaurant/data-oracle` | Data Oracle Submissions | PLANNED |
| 133 | `/ai/equity-holdings` | AI Equity Holdings | PLANNED |
| 134 | `/ai/dividend-claims` | Dividend Claims | PLANNED |
| 135 | `/ai/model-management` | AI Model Management | PLANNED |
| 136 | `/ai/api-keys` | API Keys & Integrations | PLANNED |
| 137 | `/ai/profile` | My Profile | PLANNED |

### Utility/Test Screens (4 Built)

| # | Route | Title | Status | Key UI Elements |
|---|-------|-------|--------|-----------------|
| 138 | `/` | Home Page | BUILT | Gradient avatar grid, icon variants demo |
| 139 | `/logout` | Generic Logout | BUILT | Session clear, redirect to `/` |
| 140 | `/typography-example` | Typography Demo | BUILT | Typography samples |
| 141 | `/layout-test` | Layout Test | BUILT | Layout testing page |

---

## Build Status Summary

| Category | Built | Planned | Total |
|----------|-------|---------|-------|
| Auth Screens | 8 | 0 | 8 |
| Admin Screens | 22 | 15 | 37 |
| Investor Screens | 12 | 16 | 28 |
| Chef Screens | 13 | 11 | 24 |
| Feature Screens | 3 | 0 | 3 |
| Public Screens | 3 | 0 | 3 |
| Compliance Screens | 0 | 11 | 11 |
| Legal Screens | 0 | 5 | 5 |
| Auditor Screens | 0 | 7 | 7 |
| AI Engine Screens | 0 | 11 | 11 |
| Utility/Test Screens | 4 | 0 | 4 |
| **Total** | **65** | **76** | **141** |

**Build Progress**: ~46% of all planned screens are built.

---

## Appendix: Figma Import Notes

### Recommended Figma Structure

1. **Page per Role**: Create a Figma page for each role (Admin, Investor, Chef, Compliance, Legal, Auditor, AI Engine)
2. **Frame per Screen**: Each screen as a separate frame, labeled with route and build status
3. **Flow Arrows**: Use Figma's prototyping feature to connect screens following the mermaid diagrams above
4. **Color Coding**: Use green frames for BUILT screens, gray/dashed for PLANNED screens
5. **Component Library**: Extract the shared components (sidebar, cards, tables, forms) into a Figma component library

### Mermaid to Figma

The mermaid diagrams in this document can be:
1. Rendered in any mermaid-compatible viewer (VS Code preview, GitHub, mermaid.live)
2. Exported as SVG from [mermaid.live](https://mermaid.live)
3. Imported into FigJam as images for collaborative flow mapping
4. Recreated as Figma prototyping flows for interactive navigation demos

### Key Design System Elements to Extract

- **Sidebar**: 3 variants (Admin/Investor/Chef) + collapsed rail versions
- **Cards**: Standard card with header/content/footer pattern
- **Forms**: Input groups with labels, validation states, submit buttons
- **Tables**: Sortable, filterable, paginated data tables
- **Badges**: Status badges (Active, Pending, Failed, etc.)
- **Buttons**: Primary, Secondary, Ghost, Destructive variants
- **Dialogs**: Modal overlay pattern
- **Alerts**: Info, Warning, Error, Success variants
