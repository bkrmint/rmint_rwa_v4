`# RMINT RWA Platform: Gap Analysis & Accelerated Launch Plan

**Version:** 1.0
**Date:** February 17, 2026
**Status:** Planning

---

## Table of Contents

1. [Current State Assessment](#1-current-state-assessment)
2. [Gap Analysis vs. QuillAudits RWA System Design](#2-gap-analysis-vs-quillaudits-rwa-system-design)
3. [SEC Compliance Pathway](#3-sec-compliance-pathway)
4. [Stablecoin (RMUSD) Strategy](#4-stablecoin-rmusd-strategy)
5. [Accelerated Launch Plan (4 Phases)](#5-accelerated-launch-plan-4-phases)
6. [Key Architecture Decisions](#6-key-architecture-decisions)
7. [Files Requiring Immediate Attention](#7-files-requiring-immediate-attention)
8. [Risk Register](#8-risk-register)
9. [Reference Materials](#9-reference-materials)
10. [Security Standards & Solidity Patterns Reference](#10-security-standards--solidity-patterns-reference)
11. [Audit Readiness -- From Auditor's Point of View](#11-audit-readiness----from-auditors-point-of-view)
12. [Gnosis Safe Treasury Integration Plan](#12-gnosis-safe-treasury-integration-plan)

---

## 1. Current State Assessment

### What We Have

The project is a **Next.js 14 + TypeScript frontend scaffold** (~40% complete). The foundation is solid but it is **UI-only** -- no blockchain integration, no backend, no smart contracts.

**Completed:**

- Design system and UI component library (30+ shadcn/ui components, custom Tailwind design system, themed avatars, icons)
- Authentication flows for all 4 user types (admin, investor, chef, godmode) via Alchemy Account Kit on Sepolia testnet
- Role-based middleware routing (`src/middleware.ts`) using cookie-based role checks
- Smart account UI components (onboarding, signer management, MFA setup, external wallet linking) -- **display only, no contract calls**
- Investor dashboard UI (browse offerings, portfolio view, wallet management, bank accounts)
- Chef dashboard UI (profile, wallet, bank transfers, vesting status)
- Admin restaurant management UI (listing, RMOT lifecycle 4 phases, token sale management, treasury allocations)
- Restaurant onboarding wizard (3-step form with validation)
- KYC schema defined with Zod validation (`src/features/kyc-management/types/schema.ts`)
- Campaign pages (public-facing with social share)
- Payment flow orchestrator UI
- Transaction history table UI
- Sidebar navigation (investor/chef variants), layout grid system
- Provider setup (Alchemy, QueryClient, Theme)

**Critical Gaps:**

- Zero smart contracts (no Solidity files, no Hardhat/Foundry)
- Zero blockchain interaction code (wagmi installed but not configured, no contract reads/writes)
- Zero backend (all API routes are stubs, no database connection)
- Zero real data (every component uses mock/hardcoded data)
- All contract addresses are placeholder strings (e.g., `0xInvestorJaneSA...789`)
- Firebase integration stubbed (`auth.ts`, `client.ts`, `admin.ts` are comment-only)
- Neon PostgreSQL stubbed (`client.ts` is comment-only)
- Jotai state management stubbed (`atoms.ts` is comment-only)
- KYC form component is empty
- All DeFi feature files are empty (staking, collateralization, token purchase, revenue distribution, chef vesting)

### Git History

- 11 total commits on single `main` branch
- Latest: "Update gradient avatars and icon components"
- Project is in early-to-mid development

### Architecture Spec

The `docs/aistudio.md` file (v0.6, 8700+ lines) describes the target system:

- Per-restaurant equity tokens: 30% Investor / 30% Chef / 30% AI Engine / 10% Performance Pool
- Debt tranching (senior, mezzanine, junior)
- RMUSD stablecoin collateralized by restaurant tokens
- AI-driven operational optimization and risk management
- Target chain: Base L2
- Multiple user roles: admin, investor, chef, compliance, legal, auditor, AI agent

---

## 2. Gap Analysis vs. QuillAudits RWA System Design

Reference: [QuillAudits RWA System Design](https://www.quillaudits.com/research/rwa-development/developer/rwa-system-design)

The QuillAudits RWA handbook defines 6 critical layers for a production RWA system. Below is where RMINT stands on each.

### Layer 1: Off-Chain Participants

Per QuillAudits, every off-chain participant must be modeled as a cryptographic principal with a well-defined on-chain interface, using OpenZeppelin's `AccessControlEnumerable` for role assignments and `ECDSA` for signature validation.

| Participant | QuillAudits Requirement | RMINT Status | Priority |
|---|---|---|---|
| **SPV / Trust** | Immutable SPV address in contract, `mapRights()` function, IPFS-gated subscription docs | **MISSING** -- no SPV entity, no legal structure | P0 (legal blocker) |
| **Custodian** | EIP-712 signed reserve attestations, ECDSA validation, `attestReserves()` | **MISSING** -- no custodian integration | P1 |
| **KYC/AML Provider** | Verifiable credentials (ERC-7208), DID-compatible `issueVC()` | **PARTIAL** -- Zod schema exists, service calls `/api/kyc` (route not built), form component empty | P0 |
| **Bank/Settlement** | Oracle callbacks for wire confirmations, 5% FX buffer | **UI ONLY** -- Stripe form simulates via setTimeout | P1 |
| **Auditor** | NAV challenge mechanism (UMA-style dispute), `challengeNAV()` | **MISSING** | P2 |
| **Asset Manager** | ERC-4626 vault hooks, `previewRebalance()` NAV computation | **MISSING** | P2 |

### Layer 2: Smart Contracts & Token Standards

| Component | QuillAudits Standard | RMINT Status | Priority |
|---|---|---|---|
| **Token Standard** | ERC-3643 (T-REX) with Identity Registry, or ERC-1400 partitions | **NO CONTRACTS EXIST** -- no Solidity, no Foundry | P0 |
| **Compliance Hooks** | `_beforeTokenTransfer` with registry checks, geo-blacklists, lockups, freezes | **MISSING** | P0 |
| **Vault (ERC-4626)** | Reserve-proof-driven share price, historical proof mapping | **MISSING** | P2 |
| **Settlement (ERC-7540)** | Async deposit/redeem, pendingDeposits, queuedRedemptions, liquidityBuffer | **MISSING** | P2 |

### Layer 3: Off-Chain to On-Chain Data Flow

| Component | QuillAudits Requirement | RMINT Status | Priority |
|---|---|---|---|
| **EIP-712 Proof Schema** | Typed data signatures for reserve proofs (ReserveProof struct) | **MISSING** | P1 |
| **Oracle Integration** | Chainlink Automation / API3 / UMA for NAV and reserve delivery | **MISSING** | P2 |
| **Merkle Proofs** | Document batching with on-chain root storage for custody statements | **MISSING** | P2 |

### Layer 4: Identity, Whitelisting, Compliance

| Component | QuillAudits Requirement | RMINT Status | Priority |
|---|---|---|---|
| **On-chain Identity Registry** | Dynamic attestation-based (ERC-7208), not static whitelists | **MISSING** -- middleware uses cookie-based role check only | P0 |
| **Transfer Restrictions** | Jurisdiction checks, lockup enforcement, account freezes | **MISSING** | P0 |
| **Verifiable Credentials** | KYC provider mints VC, synced to compliance registry via oracle | **MISSING** | P1 |

### Layer 5: Settlement & Accounting

| Component | QuillAudits Requirement | RMINT Status | Priority |
|---|---|---|---|
| **Async Settlement** | T+0 provisional mint, T+1-3 confirmation, T+2-30 redemptions | **MISSING** | P1 |
| **State Variables** | pendingDeposits, queuedRedemptions, liquidityBuffer, shadowNAV | **MISSING** | P1 |

### Layer 6: Legal Mapping

| Component | QuillAudits Requirement | RMINT Status | Priority |
|---|---|---|---|
| **SPV as Legal Anchor** | `address public immutable spvEntity`, legal doc hashes on IPFS | **MISSING** | P0 (legal blocker) |
| **Token as Economic Right** | Tokens represent economic rights (not ownership), PSA references pinned | **MISSING** | P0 |
| **Emergency Provisions** | `emergencyPause()`, `migrateCustodian()`, `forceFreeze()` | **MISSING** | P0 |

### Summary Score

- **Layer 1 (Off-Chain Participants):** 10% -- only KYC schema partially exists
- **Layer 2 (Smart Contracts):** 0% -- no contracts at all
- **Layer 3 (Data Flow):** 0% -- no oracle or proof infrastructure
- **Layer 4 (Compliance):** 5% -- cookie-based roles only
- **Layer 5 (Settlement):** 0% -- no settlement logic
- **Layer 6 (Legal):** 0% -- no legal structure or contract references

**Overall RWA Readiness: ~3%**

The good news: the UI scaffold is well-structured and the architecture spec is thorough. The work ahead is primarily backend, smart contracts, and legal.

---

## 3. SEC Compliance Pathway

Reference: [SEC Statement on Tokenized Securities (Jan 2026)](https://www.sec.gov/newsroom/speeches-statements/cf-crypto-securities-041025-offerings-registrations-securities-crypto-asset-markets)

### Key Principle

The SEC clarified in January 2026 that **tokenization is a change in technology only** -- all tokenized securities remain fully subject to existing federal securities laws. Restaurant equity/debt tokens are securities under the Howey test (investment of money + common enterprise + expectation of profits from others' efforts).

### Available Exemptions

| Exemption | Raise Limit | Investor Type | Timeline | Best For |
|---|---|---|---|---|
| **Reg D 506(c)** | Unlimited | Accredited only | 2-4 weeks | **Phase 1 launch** -- fastest path |
| **Reg CF** | ~$5M/year per offering | Anyone (with limits) | 4-8 weeks | Phase 2 -- broader access |
| **Reg A+ Tier 2** | $75M/year | Anyone | 6-12 months (SEC review) | Phase 3 -- scale |

### Recommended Path

1. **Launch with Reg D 506(c)** -- accredited investors only, general solicitation permitted, no SEC registration required. Form D filing with SEC within 15 days of first sale.
2. **Add Reg CF** in Phase 2 for retail investor access via a registered funding portal.
3. **Consider Reg A+** for scale once the model is proven.

### Legal Structure Required

For each restaurant tokenization:

```
RMINT Holdings LLC (Parent)
  |
  +-- Restaurant A SPV LLC (Series LLC or standalone)
  |     |-- Issues Equity Tokens (ERC-3643)
  |     |-- Issues Debt Tokens (if applicable)
  |     |-- Holds legal title to restaurant assets
  |     |-- Operating agreement defines token holder rights
  |
  +-- Restaurant B SPV LLC
  |     |-- (same structure)
  |
  +-- RMINT Technology LLC
        |-- Holds AI Engine equity stakes
        |-- Platform operations
```

### Compliance Checklist (Reg D 506c)

- [ ] Form parent entity (RMINT Holdings LLC -- Delaware)
- [ ] Engage securities attorney
- [ ] Draft Private Placement Memorandum (PPM) template
- [ ] Draft Subscription Agreement template
- [ ] Draft Operating Agreement for each restaurant SPV
- [ ] Establish accredited investor verification process (letter from CPA/attorney, or use third-party like Verify Investor, Parallel Markets)
- [ ] File Form D with SEC within 15 days of first sale
- [ ] Implement transfer restrictions in smart contracts (12-month holding period for Reg D)
- [ ] Implement bad actor disqualification checks
- [ ] Set up Blue Sky filings per state where investors reside
- [ ] Anti-money laundering (AML) program
- [ ] Know Your Customer (KYC) procedures
- [ ] Investor suitability checks

---

## 4. Stablecoin (RMUSD) Strategy

Reference: [QuillAudits - Stablecoins: The First RWA](https://www.quillaudits.com/research/rwa-development/developer/first-rwa-stablecoins)

### Current Spec (from aistudio.md)

RMUSD is designed as an RWA-backed stablecoin collateralized by restaurant equity/debt tokens, pegged 1:1 to USD.

### Critical Issue

RMUSD as currently designed has a fundamental bootstrapping problem:

1. **No liquid market** exists for restaurant tokens -- you cannot reliably price them
2. **No oracle infrastructure** exists to value restaurant performance
3. **Illiquid collateral** creates bank-run risk (per QuillAudits: "illiquid reserves can trigger rapid bank run dynamics during market stress")
4. **Regulatory complexity** -- a stablecoin backed by security tokens is itself likely a security

### Recommendation: Phased Approach

| Phase | Settlement Currency | Rationale |
|---|---|---|
| **Phase 1-2** | USDC on Base | Proven, liquid, regulated (Circle), easy integration |
| **Phase 3** | RMUSD (hybrid-backed) | Launch only after: (a) token market exists, (b) oracle pricing works, (c) legal opinion obtained |

### RMUSD Architecture (When Ready)

Per QuillAudits guidance, RMUSD should follow the RWA-backed model (similar to Ondo USDY):

```
Collateral Types:
  - Restaurant Equity Tokens (RMOT) -- primary
  - USDC reserves -- liquidity buffer (15-20% of TVL)
  - Short-duration T-Bills -- yield generation

Contracts Required:
  - RMUSD.sol (ERC-20 + ERC-4626 vault)
  - CollateralVault.sol (accepts RMOT + USDC)
  - PriceOracle.sol (Chainlink + custom restaurant performance feeds)
  - LiquidationEngine.sol (CDP-style liquidation)
  - StabilityModule.sol (arbitrage incentives, peg defense)
  - ReserveProof.sol (EIP-712 signed attestations)

Overcollateralization: 150%+ (given illiquid collateral)
Liquidation Threshold: 120%
Liquidity Buffer: 15-20% of TVL in USDC/T-Bills
```

---

## 5. Accelerated Launch Plan (4 Phases)

### Phase 1: Foundation (Weeks 1-4) -- "Make It Work"

Goal: Build critical backend infrastructure and first smart contract.

#### 1a. Database Layer

**Objective:** Set up Neon PostgreSQL with Drizzle ORM.

**Tasks:**
- [ ] Create Neon project and get connection string
- [ ] Install dependencies: `drizzle-orm`, `@neondatabase/serverless`, `drizzle-kit`
- [ ] Create `drizzle.config.ts` at project root
- [ ] Create `src/db/drizzle.ts` -- Neon serverless connection
- [ ] Create `src/db/schema.ts` -- full schema:
  - `users` (id, wallet_address, email, role, kyc_status, created_at)
  - `kyc_submissions` (id, user_id, status, provider_reference, documents, verified_at)
  - `restaurants` (id, legal_name, display_name, status, spv_address, chain_id, created_at)
  - `restaurant_contracts` (id, restaurant_id, contract_type, address, chain_id, deployed_at)
  - `token_sales` (id, restaurant_id, contract_address, status, price, supply, start_date, end_date)
  - `investor_holdings` (id, user_id, restaurant_id, token_type, amount, purchase_price, purchased_at)
  - `transactions_log` (id, user_id, type, tx_hash, status, amount, created_at)
  - `vesting_schedules` (id, user_id, restaurant_id, total_amount, cliff_date, end_date, claimed_amount)
- [ ] Run initial migration
- [ ] Implement `src/lib/neon/client.ts` with actual connection

**Files to modify:**
- `src/lib/neon/client.ts` (replace stub)
- New: `src/db/schema.ts`
- New: `src/db/drizzle.ts`
- New: `drizzle.config.ts`
- New: `.env.example`

#### 1b. API Routes

**Objective:** Implement core Next.js API routes.

**Tasks:**
- [ ] `/api/auth/verify` -- server-side session verification with Alchemy
- [ ] `/api/kyc` (POST) -- accept KYC submission, store in DB, upload docs to Firebase Storage
- [ ] `/api/kyc/status` (GET) -- check KYC status for current user
- [ ] `/api/admin/restaurants` (GET) -- list all restaurants
- [ ] `/api/admin/restaurants` (POST) -- create new restaurant record
- [ ] `/api/admin/restaurants/[id]/tokenize` (POST) -- initiate tokenization workflow
- [ ] `/api/investor/portfolio` (GET) -- get investor holdings
- [ ] `/api/investor/transactions` (GET) -- get transaction history

**Files to create/modify:**
- `src/app/api/auth/verify/route.ts`
- `src/app/api/kyc/route.ts`
- `src/app/api/kyc/status/route.ts`
- `src/app/api/admin/restaurants/route.ts`
- `src/app/api/admin/restaurants/[id]/tokenize/route.ts`
- `src/app/api/investor/portfolio/route.ts`
- `src/app/api/investor/transactions/route.ts`

#### 1c. Smart Contract Foundation

**Objective:** Set up Foundry and implement core RMOT token with compliance.

**Tasks:**
- [ ] Initialize Foundry project in `/contracts`
- [ ] Install OpenZeppelin contracts
- [ ] Implement `RMOTToken.sol`:
  - ERC-20 base with 18 decimals
  - `_beforeTokenTransfer` hook querying IdentityRegistry
  - `pause()`, `freeze()`, `forceTransfer()` for regulatory compliance
  - `lockupUntil` mapping for Reg D 12-month holding period
  - Immutable `spvEntity` address
  - `PSA_HASH` constant (IPFS reference)
  - Events: `TokenMinted`, `TokenBurned`, `TransferBlocked`, `AccountFrozen`
- [ ] Implement `IdentityRegistry.sol`:
  - `registerIdentity(address, uint16 country, bytes32 kycHash)`
  - `isEligible(address, uint16 jurisdiction) -> bool`
  - `removeIdentity(address)`
  - Role-based access: `REGISTRAR_ROLE`, `COMPLIANCE_ROLE`
- [ ] Implement `ComplianceModule.sol`:
  - Jurisdiction-based transfer rules
  - Max holder count per jurisdiction
  - Lockup period enforcement
  - Daily transfer limits (optional)
- [ ] Implement `TokenFactory.sol`:
  - `deployRestaurantToken(name, symbol, supply, spvAddress, psaHash) -> address`
  - Deploys RMOT + IdentityRegistry + Compliance as a set
  - Stores deployment records
  - Events: `RestaurantTokenized`
- [ ] Write unit tests for all contracts
- [ ] Deploy to Base Sepolia testnet

**Files to create:**
- `contracts/foundry.toml`
- `contracts/src/RMOTToken.sol`
- `contracts/src/IdentityRegistry.sol`
- `contracts/src/ComplianceModule.sol`
- `contracts/src/TokenFactory.sol`
- `contracts/test/RMOTToken.t.sol`
- `contracts/test/TokenFactory.t.sol`
- `contracts/script/Deploy.s.sol`

#### 1d. Wagmi/Viem Integration

**Objective:** Connect the frontend to real blockchain state.

**Tasks:**
- [ ] Install `viem` (required by wagmi v2)
- [ ] Create wagmi config: Base + Base Sepolia chains, Alchemy transport
- [ ] Update `src/providers/index.tsx` with WagmiProvider
- [ ] Create `src/lib/contracts/abis/` directory with compiled ABIs
- [ ] Create `src/lib/contracts/addresses.ts` with deployed contract addresses per chain
- [ ] Create hooks:
  - `useRMOTToken.ts` -- read balance, allowance, token info
  - `useTokenFactory.ts` -- deploy new restaurant token
  - `useIdentityRegistry.ts` -- check eligibility, register identity
- [ ] Wire `src/features/restaurant-hub/RMOTContract.tsx` to real contract reads
- [ ] Wire `src/features/smart-accounts/SmartAccountOverview.tsx` to real balances
- [ ] Implement Jotai atoms (`src/lib/jotai/atoms.ts`):
  - `currentUserAtom`
  - `selectedRestaurantAtom`
  - `walletStateAtom`

**Files to modify:**
- `src/providers/index.tsx`
- `src/lib/constants/index.ts`
- `src/lib/jotai/atoms.ts`
- `src/features/restaurant-hub/RMOTContract.tsx`
- `src/features/smart-accounts/SmartAccountOverview.tsx`

**Files to create:**
- `src/lib/contracts/abis/RMOTToken.json`
- `src/lib/contracts/abis/TokenFactory.json`
- `src/lib/contracts/abis/IdentityRegistry.json`
- `src/lib/contracts/addresses.ts`
- `src/hooks/useRMOTToken.ts`
- `src/hooks/useTokenFactory.ts`
- `src/hooks/useIdentityRegistry.ts`

---

### Phase 2: Core Flows (Weeks 5-8) -- "Make It Real"

Goal: Implement end-to-end business flows with real blockchain interactions.

#### 2a. KYC/Compliance Pipeline

**Objective:** Complete KYC flow from form submission to on-chain identity registration.

**Tasks:**
- [ ] Select and integrate KYC provider API (recommended: Sumsub or Synaps)
- [ ] Complete `src/features/kyc-management/components/KycForm.tsx` with:
  - Personal info fields (from existing Zod schema)
  - Document upload (driver's license, utility bill)
  - Selfie/photo capture (using existing `useWebcam` hook)
  - Google Places address validation
- [ ] Implement `/api/kyc` to:
  - Submit to KYC provider API
  - Store submission record in DB
  - Upload documents to Firebase Storage
- [ ] Implement KYC webhook handler (`/api/webhooks/kyc`) for provider callbacks
- [ ] On KYC approval: call `IdentityRegistry.registerIdentity()` on-chain
- [ ] Implement accredited investor verification:
  - Integration with Verify Investor or Parallel Markets API
  - Or: manual verification flow (upload CPA/attorney letter)
- [ ] Update middleware to verify on-chain identity status (not just cookies)

**Key Integration Flow:**
```
User submits KYC form
  -> POST /api/kyc
  -> KYC Provider API (Sumsub/Synaps)
  -> Provider webhook callback
  -> Update DB status
  -> If approved: tx to IdentityRegistry.registerIdentity()
  -> User wallet now whitelisted for token transfers
```

#### 2b. Token Sale Module

**Objective:** Enable investors to purchase restaurant equity tokens.

**Smart Contract Tasks:**
- [ ] Implement `TokenSale.sol`:
  - Accept USDC payments (ERC-20 approve + transferFrom)
  - Check buyer is whitelisted in IdentityRegistry
  - Enforce minimum/maximum investment per investor
  - Time-bounded sale phases (configurable start/end)
  - Hardcap on total raise
  - 12-month lockup period (Reg D requirement)
  - Refund mechanism if softcap not met
  - Events: `TokensPurchased`, `SaleStarted`, `SaleClosed`, `RefundClaimed`

**Frontend Tasks:**
- [ ] Complete `src/features/rwa-token-purchase/PurchaseForm.tsx`:
  - Select restaurant offering
  - Input investment amount
  - Show token price, amount to receive, fees
  - USDC approval step
  - Purchase execution step
  - Transaction confirmation
- [ ] Complete `src/features/rwa-token-purchase/PaymentMethodSelector.tsx`:
  - USDC on Base
  - Bank wire (fiat on-ramp via Stripe/Wyre)
- [ ] Complete `src/features/rwa-token-purchase/types.ts` and `actions.ts`
- [ ] Wire investor browse page to real token sale data
- [ ] Build transaction status tracking UI

**Key Flow:**
```
Investor browses offerings
  -> Selects restaurant
  -> Inputs amount
  -> Approves USDC spending (smart account gasless tx)
  -> Calls TokenSale.purchase()
  -> Tokens minted to investor (with lockup)
  -> DB updated with holding record
  -> Transaction logged
```

#### 2c. Chef Vesting

**Objective:** Implement vesting for chef/co-owner 30% equity allocation.

**Smart Contract Tasks:**
- [ ] Implement `ChefVesting.sol`:
  - Cliff period (e.g., 6 months)
  - Linear vesting over remaining period (e.g., 36 months)
  - `claimVestedTokens()` -- release unlocked tokens
  - `vestedAmount(address) -> uint256` -- view function
  - `unvestedAmount(address) -> uint256`
  - Revocation by admin (for departure scenarios)
  - Events: `TokensVested`, `TokensClaimed`, `VestingRevoked`

**Frontend Tasks:**
- [ ] Complete `src/features/chef-vesting/VestingStatusDisplay.tsx`:
  - Show vesting schedule timeline
  - Vested vs. unvested amounts
  - Next vesting date
  - Claim button
- [ ] Complete `src/features/chef-vesting/ClaimVestedTokensButton.tsx`:
  - Call `ChefVesting.claimVestedTokens()`
  - Transaction confirmation
- [ ] Complete `src/features/chef-vesting/ChefEquityPage.tsx`:
  - Overview of chef's equity position
  - Vesting progress visualization
  - Historical claims

#### 2d. Treasury Safe

**Objective:** Multi-sig treasury management for each restaurant.

**Tasks:**
- [ ] Integrate Safe (Gnosis) SDK (`@safe-global/safe-core-sdk`)
- [ ] Implement Safe creation during restaurant tokenization
- [ ] Wire `src/features/restaurant-hub/SAFEContract.tsx`:
  - Display Safe balance and token holdings
  - Create allocation proposals (multi-sig transactions)
  - Approve/reject proposals
  - Execute confirmed proposals
- [ ] Define default Safe signers: Admin + Chef + AI agent wallet

#### 2e. Revenue Distribution

**Objective:** Distribute restaurant profits to token holders.

**Smart Contract Tasks:**
- [ ] Implement `RevenueDistributor.sol`:
  - `depositRevenue(uint256 amount)` -- admin deposits USDC revenue
  - Calculates pro-rata distribution:
    - 30% to investor token holders (proportional to holdings)
    - 30% to chef (via vesting contract or direct)
    - 30% to AI engine wallet
    - 10% to performance/strategic pool
  - `claimDividend()` -- token holders claim their share
  - Epoch-based: each revenue deposit creates a new distribution epoch
  - Events: `RevenueDeposited`, `DividendClaimed`, `EpochCreated`

**Frontend Tasks:**
- [ ] Complete `src/features/revenue-distribution/AdminDistributionForm.tsx`:
  - Input revenue amount
  - Preview distribution breakdown
  - Execute deposit
- [ ] Complete `src/features/revenue-distribution/InvestorClaimCard.tsx`:
  - Show unclaimed dividends
  - Claim button
  - Historical distributions
- [ ] Complete remaining page files

---

### Phase 3: DeFi Layer (Weeks 9-12) -- "Make It Scale"

Goal: Add stablecoin, secondary market, and oracle infrastructure.

#### 3a. RMUSD Stablecoin

**Prerequisites:** Token market must exist with some price discovery.

**Smart Contract Tasks:**
- [ ] Implement `RMUSD.sol` (ERC-20 stablecoin)
- [ ] Implement `CollateralVault.sol` (ERC-4626):
  - Accept RMOT tokens as collateral
  - Accept USDC as liquidity buffer
  - Overcollateralization requirement: 150%
  - `depositCollateral()` + `mintRMUSD()`
  - `burnRMUSD()` + `withdrawCollateral()`
  - Share price driven by oracle-verified reserve proofs
- [ ] Implement `PriceOracle.sol`:
  - Chainlink integration for USDC/USD
  - Custom restaurant token valuation:
    - Based on: revenue, NAV, token sale price, secondary market price
    - Updated periodically by authorized oracle role
  - Staleness checks (revert if data > 24h old)
- [ ] Implement `LiquidationEngine.sol`:
  - Monitor collateral ratios
  - Liquidation threshold: 120%
  - Liquidation penalty: 10%
  - Dutch auction for liquidated collateral
- [ ] Implement `StabilityModule.sol`:
  - Peg defense mechanisms
  - Arbitrage incentives
  - Emergency reserves

**Frontend Tasks:**
- [ ] Complete `src/features/rmusd-collateralization/CdpManagementForm.tsx`
- [ ] Complete `src/features/rmusd-collateralization/RmusdBorrowPage.tsx`
- [ ] Complete `src/features/rmusd-staking/StakingPoolInterface.tsx`
- [ ] Complete `src/features/rmusd-staking/RmusdStakingPage.tsx`

#### 3b. Secondary Market

**Tasks:**
- [ ] Option A: Permissioned AMM pool (RMOT/USDC) with compliance hooks
  - Only whitelisted addresses can trade
  - Transfer restrictions enforced by token contract
- [ ] Option B: Integration with RWA-focused exchanges
  - tZERO, Securitize Markets, INX
  - Requires broker-dealer relationship
- [ ] Implement orderbook or AMM UI for trading

#### 3c. Oracle Infrastructure

**Tasks:**
- [ ] Set up Chainlink Automation for periodic NAV updates
- [ ] Implement restaurant performance data pipeline:
  - POS system integration (Square, Toast, Clover APIs)
  - Revenue, COGS, labor cost, customer count
  - Data → signed attestation → on-chain
- [ ] Implement EIP-712 reserve proof schema (per QuillAudits):
  - `ReserveProof` struct with timestamp, assetAddress, totalValueUSD, circulatingShares, docMerkleRoot
  - Custodian signature verification
- [ ] IPFS integration for legal document storage
  - PPM, subscription agreements, financial statements
  - Merkle root of document hashes stored on-chain

---

### Phase 4: Audit, Legal & Launch (Weeks 13-16)

Goal: Get production-ready and launch pilot.

#### 4a. Legal Structure

**Tasks:**
- [ ] Engage securities attorney (firms: Anderson P.C., Fenwick, Astraea Counsel)
- [ ] Form RMINT Holdings LLC (Delaware)
- [ ] Create SPV template (Series LLC recommended for efficiency)
- [ ] Draft PPM template for Reg D 506(c) offerings
- [ ] Draft Subscription Agreement template
- [ ] Draft Operating Agreement for restaurant SPVs
- [ ] Obtain legal opinion on token classification
- [ ] Set up escrow account for investor funds
- [ ] Establish broker-dealer relationship (or use registered platform like Securitize/Republic)
- [ ] Pin all legal documents to IPFS, store hashes in contracts

#### 4b. Smart Contract Audit

**Tasks:**
- [ ] Internal security review and test coverage (>95%)
- [ ] Engage external auditor:
  - QuillAudits (RWA specialty, referenced throughout)
  - OpenZeppelin (gold standard)
  - Trail of Bits (top-tier)
  - Certik (fast turnaround)
- [ ] Fix all findings (critical, high, medium)
- [ ] Re-audit critical paths
- [ ] Publish audit report for investor confidence
- [ ] Set up bug bounty program (Immunefi)

#### 4c. Testnet to Mainnet

**Tasks:**
- [ ] Comprehensive testnet testing on Base Sepolia:
  - Full restaurant tokenization flow
  - Token sale with test USDC
  - Vesting + claims
  - Revenue distribution
  - Transfer restriction enforcement
- [ ] Staging environment with production-like data
- [ ] Deploy to Base L2 mainnet
- [ ] Verify all contracts on Basescan
- [ ] Set up monitoring (Tenderly, Alchemy Notify)
- [ ] Incident response playbook

#### 4d. Pilot Launch

**Tasks:**
- [ ] Select first restaurant for tokenization
- [ ] Complete restaurant legal onboarding (SPV formation, agreements)
- [ ] Deploy restaurant-specific contracts
- [ ] Limited investor onboarding (10-20 accredited investors)
- [ ] Monitor all transactions and flows
- [ ] Collect feedback, iterate
- [ ] Prepare for broader launch

---

## 6. Key Architecture Decisions

These decisions should be made before starting Phase 1.

### Decision 1: Token Standard

| Option | Pros | Cons | Recommendation |
|---|---|---|---|
| **ERC-3643 (T-REX)** | Built for regulated securities, has Identity Registry + Compliance + Trusted Issuers, $28B tokenized, strong ecosystem | More opinionated, heavier contract | **RECOMMENDED** -- purpose-built for this use case |
| **ERC-1400** | Flexible partitions, good for tranching | Less ecosystem support, older standard | Consider for debt tranching later |
| **Custom ERC-20 + hooks** | Full control | Reinventing the wheel, audit risk | Not recommended |

### Decision 2: KYC Provider

| Provider | Pricing | Strengths | Integration |
|---|---|---|---|
| **Sumsub** | ~$1-2/check | Best UX, 220+ countries, crypto-native | REST API + webhooks |
| **Jumio** | Enterprise pricing | Enterprise grade, bank-level | REST API + SDK |
| **Synaps** | ~$0.50/check | Crypto-native, affordable | REST API + SDK |
| **Parallel Markets** | Custom | Accredited investor verification built-in | REST API |

**Recommendation:** Sumsub for KYC + Parallel Markets for accredited investor verification.

### Decision 3: Database

**Decision:** Neon PostgreSQL + Drizzle ORM (as already planned)
- Serverless, scales with Vercel
- Drizzle has excellent TypeScript support
- Connection pooling built into Neon

### Decision 4: Target Chain

**Decision:** Base L2 (as specified in aistudio.md)
- Low gas fees (~$0.01 per tx)
- Coinbase ecosystem (fiat on/off-ramp)
- EVM compatible
- Growing RWA ecosystem
- Testnet: Base Sepolia

### Decision 5: Settlement Currency

| Phase | Currency | Rationale |
|---|---|---|
| Phase 1-2 | **USDC on Base** | Proven, regulated, liquid, Circle compliance |
| Phase 3+ | **RMUSD** | Only after token market + oracle infrastructure exists |

### Decision 6: File Storage

**Decision:** Firebase Storage (as planned) for KYC documents, legal docs.
- Alternative: Supabase Storage or direct S3.
- For legal documents referenced in contracts: IPFS (Pinata or web3.storage).

---

## 7. Files Requiring Immediate Attention

### Empty/Stub Files (Blocking Core Functionality)

**Infrastructure:**
- `src/lib/neon/client.ts` -- database connection (comment only)
- `src/lib/firebase/client.ts` -- Firebase init (comment only)
- `src/lib/firebase/auth.ts` -- Firebase auth (comment only)
- `src/lib/firebase/admin.ts` -- Firebase admin (comment only)
- `src/lib/firebase/storage.ts` -- Firebase storage
- `src/lib/jotai/atoms.ts` -- global state atoms (comment only)
- `src/lib/jotai/provider.tsx` -- Jotai provider (comment only)
- `src/lib/constants/index.ts` -- contract addresses, chain config (comment only)
- `src/lib/types/user.ts` -- user type definitions (comment only)
- `src/lib/neon/schema.ts` -- DB schema (comment only)
- `src/lib/neon/queries/user.queries.ts` -- user queries (comment only)
- `src/app/api/health/route.ts` -- health check (comment only)

**Feature Files (All Empty):**
- `src/features/kyc-management/components/KycForm.tsx`
- `src/features/rwa-token-purchase/PurchaseForm.tsx`
- `src/features/rwa-token-purchase/PaymentMethodSelector.tsx`
- `src/features/rwa-token-purchase/RmusdAcquisitionModal.tsx`
- `src/features/rwa-token-purchase/RwaTokenPurchasePage.tsx`
- `src/features/rwa-token-purchase/actions.ts`
- `src/features/rwa-token-purchase/types.ts`
- `src/features/chef-vesting/ClaimVestedTokensButton.tsx`
- `src/features/chef-vesting/VestingStatusDisplay.tsx`
- `src/features/chef-vesting/ChefEquityPage.tsx`
- `src/features/rmusd-staking/StakingPoolInterface.tsx`
- `src/features/rmusd-staking/RmusdStakingPage.tsx`
- `src/features/rmusd-collateralization/CdpManagementForm.tsx`
- `src/features/rmusd-collateralization/RmusdBorrowPage.tsx`
- `src/features/revenue-distribution/AdminDistributionForm.tsx`
- `src/features/revenue-distribution/InvestorClaimCard.tsx`
- `src/features/revenue-distribution/AdminRevenueFinancialsPage.tsx`
- `src/features/revenue-distribution/InvestorClaimsPage.tsx`
- `src/hooks/useDebounce.ts`
- `src/hooks/useWindowSize.ts`

### New Files to Create

**Smart Contracts:**
- `contracts/foundry.toml`
- `contracts/src/RMOTToken.sol`
- `contracts/src/IdentityRegistry.sol`
- `contracts/src/ComplianceModule.sol`
- `contracts/src/TokenFactory.sol`
- `contracts/src/TokenSale.sol`
- `contracts/src/ChefVesting.sol`
- `contracts/src/RevenueDistributor.sol`
- `contracts/test/*.t.sol`
- `contracts/script/Deploy.s.sol`

**Database:**
- `drizzle.config.ts`
- `src/db/schema.ts`
- `src/db/drizzle.ts`

**Frontend Integration:**
- `src/lib/contracts/abis/*.json`
- `src/lib/contracts/addresses.ts`
- `src/hooks/useRMOTToken.ts`
- `src/hooks/useTokenFactory.ts`
- `src/hooks/useIdentityRegistry.ts`
- `src/hooks/useTokenSale.ts`
- `src/hooks/useChefVesting.ts`
- `src/hooks/useRevenueDistributor.ts`

**Configuration:**
- `.env.example`

---

## 8. Risk Register

| Risk | Likelihood | Impact | Mitigation |
|---|---|---|---|
| **SEC enforcement** -- tokens classified as unregistered securities | High (if no exemption) | Critical | Use Reg D 506(c), engage securities attorney, file Form D |
| **Smart contract exploit** -- funds drained or tokens manipulated | Medium | Critical | Professional audit, comprehensive tests, bug bounty, timelock on admin functions |
| **RMUSD depeg** -- stablecoin loses peg due to illiquid collateral | High (if launched prematurely) | High | Defer RMUSD to Phase 3, use USDC initially, 150%+ overcollateralization |
| **Oracle manipulation** -- false NAV data used to mint/redeem | Medium | High | Multi-oracle setup, staleness checks, dispute mechanism |
| **Restaurant failure** -- underlying business goes bankrupt | Medium | Medium | Diversification across restaurants, AI risk monitoring, insurance |
| **KYC/AML failure** -- non-compliant investor transacts | Low (with proper system) | High | On-chain identity registry, automated transfer restrictions |
| **Key person risk** -- chef departs | Medium | Medium | Vesting with clawback, replacement provisions in operating agreement |
| **Regulatory change** -- new laws affect token classification | Low-Medium | High | Flexible contract design (upgradeable proxy), legal monitoring |
| **Liquidity risk** -- investors cannot exit positions | High (early stage) | Medium | Plan for secondary market (Phase 3), buyback mechanism |
| **Technology risk** -- Base L2 downtime or issues | Low | Medium | Multi-chain readiness, circuit breakers |

---

## 9. Reference Materials

### Industry Standards
- [QuillAudits RWA Handbook](https://www.quillaudits.com/research/rwa-development)
- [QuillAudits RWA System Design](https://www.quillaudits.com/research/rwa-development/developer/rwa-system-design)
- [QuillAudits Stablecoins Guide](https://www.quillaudits.com/research/rwa-development/developer/first-rwa-stablecoins)
- [ERC-3643 Documentation](https://docs.erc3643.org/)
- [ERC-3643 GitHub](https://github.com/ERC-3643/ERC-3643)

### Security Audit References
- [QuillAudits -- Top 10 RWA Attack Vectors](https://www.quillaudits.com/blog/rwa/top-10-rwa-attack-vectors) -- RWA-specific security risks and mitigations
- [QuillAudits -- Audit Readiness Checklist](https://www.quillaudits.com/blog/web3-security/smart-contract-audit-readiness-checklist) -- Pre-audit preparation guide
- [QuillAudits -- RWA Security Audit Service](https://www.quillaudits.com/services/rwa-security-audit) -- RWA-specialized audit methodology
- [QuillAudits -- Access Control: Top Crypto Attack Vector](https://www.quillaudits.com/blog/web3-security/access-control-flaw-remain-top-crypto-attack-vector) -- Why access control remains #1 attack vector
- [Cyfrin -- Permissioned Capital Market Vulnerabilities](https://www.cyfrin.io/blog/vulnerabilities-in-permissioned-capital-market-smart-contract-protocols) -- TradFi/RWA-specific vulnerability classes from private audits
- [Cyfrin -- Solodit Audit Checklist](https://solodit.cyfrin.io/checklist) -- ~380 audit checks across all categories
- [Cyfrin -- Audit Checklist (GitHub)](https://github.com/Cyfrin/audit-checklist) -- Raw JSON checklist for automation
- [Cyfrin -- Reentrancy Attacks](https://www.cyfrin.io/blog/what-is-a-reentrancy-attack-solidity-smart-contracts) -- Types and prevention strategies
- [Cyfrin -- Front-Running Attacks](https://www.cyfrin.io/blog/solodit-checklist-explained-4-front-running-attacks) -- Commit-reveal, dust transactions, two-tx actions
- [Cyfrin -- Rug Pull Prevention](https://www.cyfrin.io/blog/solodit-checklist-explained-10-rug-pull) -- Centralization risk and admin key management
- [Cyfrin -- Web3 Operational Security](https://www.cyfrin.io/blog/web3-operational-security-design-processes-infrastructure) -- Key management, layered defense

### Solidity Patterns References (RareSkills)
- [RareSkills -- SafeERC20](https://www.rareskills.io/post/safe-erc20) -- Why and how to use SafeERC20
- [RareSkills -- Custom Errors](https://www.rareskills.io/post/solidity-custom-errors) -- Gas savings and structured error data
- [RareSkills -- Storage Packing](https://www.rareskills.io/post/solidity-storage) -- Efficient struct layout
- [RareSkills -- UUPS Proxy](https://www.rareskills.io/post/uups-proxy) -- Upgrade pattern implementation
- [RareSkills -- ERC20 Snapshot](https://www.rareskills.io/post/erc20-snapshot) -- Snapshot-based dividend distribution
- [RareSkills -- EIP-1167 Minimal Proxy](https://www.rareskills.io/post/eip-1167-minimal-proxy-standard) -- Factory gas optimization
- [RareSkills -- ReentrancyGuard](https://www.rareskills.io/post/where-to-find-solidity-reentrancy-attacks) -- Guard placement and patterns

### Regulatory
- [SEC Statement on Tokenized Securities (2026)](https://www.sec.gov/newsroom/speeches-statements/cf-crypto-securities-041025-offerings-registrations-securities-crypto-asset-markets)
- [Fenwick - Tokenized RWAs: Pathways to SEC Registration](https://www.fenwick.com/insights/publications/tokenized-real-world-assets-pathways-to-sec-registration)
- [Astraea - Token Launch Legal Checklist](https://astraea.law/insights/token-launch-legal-checklist-sec-compliance-2025)
- [Anderson P.C. - Reg A Tokenized Offerings](https://anderpc.com/insights/conducting-a-tokenized-offering-under-regulation-a-anderson-pc)

### Platform References
- [Centrifuge RWA Launchpad](https://centrifuge.io/blog/centrifuge-rwa-launchpad)
- [Centrifuge Tokenization Docs](https://docs.centrifuge.io/user/concepts/tokenization)
- [Ondo Finance (USDY)](https://ondo.finance/)
- [Securitize](https://securitize.io/)

### Treasury & Multi-sig
- [Safe{Wallet} (Gnosis Safe)](https://safe.global/) -- Multi-sig treasury management
- [Safe{Core} SDK Documentation](https://docs.safe.global/sdk/overview) -- Protocol Kit, API Kit, Relay Kit
- [Safe Protocol Kit](https://docs.safe.global/sdk/protocol-kit) -- Deploy, create transactions, sign, execute

### Technical
- [Neon + Drizzle Setup Guide](https://neon.tech/guides/drizzle-local-vercel)
- [Alchemy Account Kit](https://accountkit.alchemy.com/)
- [Base L2 Documentation](https://docs.base.org/)
- [Foundry Book](https://book.getfoundry.sh/)
- [OpenZeppelin Contracts](https://docs.openzeppelin.com/contracts/)

---

## 10. Security Standards & Solidity Patterns Reference

This section documents every security pattern and standard used (or planned) across RMINT smart contracts. It serves as a single reference for the development team and future auditors.

### 10.1 Token Standard: ERC-3643 (T-REX)

**Why ERC-3643:** Purpose-built for regulated securities with $28B+ tokenized. Provides built-in compliance hooks, identity registry, and freeze/seize capabilities required by SEC Reg D.

| Feature | How RMINT Uses It |
|---|---|
| Identity Registry | `IdentityRegistry.sol` -- on-chain KYC whitelist; every transfer checks `isVerified()` |
| Compliance Hooks | `ComplianceModule.sol` -- `canTransfer()` called in `RMOTToken._update()` before every transfer |
| Freeze/Seize | `RMOTToken.freezeAccount()` / `forceTransfer()` -- regulatory enforcement |
| Transfer Restrictions | Jurisdiction blacklist, per-address lockup, max holders per jurisdiction |

**Contract:** `contracts/src/RMOTToken.sol`
**Reference:** [ERC-3643 Documentation](https://docs.erc3643.org/)

### 10.2 Access Control: Role-Based (RBAC)

Uses OpenZeppelin v5 `AccessControlEnumerable` across all contracts. Follows the principle of least privilege -- each role has the minimum permissions needed.

**Role Hierarchy:**

```
DEFAULT_ADMIN_ROLE (owner)
├── MINTER_ROLE        -- RMOTToken: mint initial supply (renounced after initial mint)
├── COMPLIANCE_ROLE    -- RMOTToken: freeze/unfreeze, forceTransfer
│                      -- ComplianceModule: blacklist jurisdictions, set lockups
├── REGULATOR_ROLE     -- RMOTToken: emergencyPause (global halt)
├── REGISTRAR_ROLE     -- IdentityRegistry: register/remove/update identities
└── DEPLOYER_ROLE      -- TokenFactory: deploy restaurant contract suites
```

**Key Design Decisions:**
- `MINTER_ROLE` is renounced after initial mint, making supply immutable (SPEC_CHANGES.md Section 4.3)
- No function is publicly callable for state changes without a role check
- `DEFAULT_ADMIN_ROLE` is the only role that can grant/revoke other roles
- All role changes emit events for audit trail

### 10.3 Security Patterns in Use

#### Check-Effects-Interactions (CEI)

All state mutations happen before external calls. Used in `RMOTToken._update()` where compliance checks (effects) occur before the actual transfer (interaction).

**Reference:** [Cyfrin -- Reentrancy Attacks](https://www.cyfrin.io/blog/what-is-a-reentrancy-attack-solidity-smart-contracts)

#### ReentrancyGuard (OpenZeppelin)

Applied to functions that make external calls or handle value transfers:
- **Current:** `RMOTToken.forceTransfer()` (uses `nonReentrant`)
- **Planned:** `TokenSale.purchase()`, `ChefVesting.claim()`, `RevenueDistributor.claimDividend()`

#### SafeERC20 (OpenZeppelin)

Wraps ERC-20 calls (`transfer`, `transferFrom`, `approve`) to handle non-standard tokens (e.g., USDT which returns no bool). Used for all USDC interactions.

- **Planned:** `TokenSale.sol` (accepting USDC payments), `RevenueDistributor.sol` (distributing USDC dividends)
- **Import:** `import {SafeERC20} from "@openzeppelin/contracts/token/ERC20/utils/SafeERC20.sol";`

**Reference:** [RareSkills -- SafeERC20](https://www.rareskills.io/post/safe-erc20)

#### ERC20Pausable

Global circuit breaker allowing `REGULATOR_ROLE` to halt all transfers immediately. Inherited by `RMOTToken.sol`.

#### Account Freeze/Seize

Regulatory compliance mechanism:
- `freezeAccount(address)` -- blocks all transfers to/from the account
- `forceTransfer(from, to, amount)` -- legal recovery (court orders, AML seizure)
- Both gated by `COMPLIANCE_ROLE` and emit indexed events

#### Custom Errors (Planned Migration)

Migrating from string reverts to custom errors. Saves ~200 gas per revert and provides structured error data for off-chain parsing.

```solidity
// Before (current):
require(condition, "RMOTToken: transfer not compliant");

// After (planned):
error TransferNotCompliant(address from, address to, uint256 amount);
if (!condition) revert TransferNotCompliant(from, to, amount);
```

**Reference:** [RareSkills -- Custom Errors](https://www.rareskills.io/post/solidity-custom-errors)

#### Storage Packing

Planned for `IdentityRegistry.Identity` struct -- downsize `registeredAt` from `uint256` to `uint48` (sufficient until year 8.9M) to pack with `countryCode` (uint16) and `isVerified` (bool) into a single 32-byte storage slot.

```solidity
// Before: 3 storage slots
struct Identity {
    uint16 countryCode;    // slot 1
    bool isVerified;       // slot 2
    uint256 registeredAt;  // slot 3
}

// After: 1 storage slot
struct Identity {
    uint16 countryCode;    // ─┐
    bool isVerified;       //  ├── slot 1 (packed)
    uint48 registeredAt;   // ─┘
    bytes32 kycHash;       // slot 2
}
```

**Reference:** [RareSkills -- Storage Packing](https://www.rareskills.io/post/solidity-storage)

#### Immutable Variables

Constructor-set values that never change are declared `immutable`, saving gas on every read (no SLOAD, value inlined in bytecode):
- `RMOTToken`: `spvEntity`, `identityRegistry`, `complianceModule`
- `TokenFactory`: none currently (consider for future optimization)

### 10.4 Upgrade Patterns

| Contract | Upgradeable? | Pattern | Rationale |
|---|---|---|---|
| RMOTToken | **No** (immutable) | N/A | Investors need assurance token logic won't change |
| IdentityRegistry | **Yes** | UUPS Proxy | Compliance rules may evolve with regulations |
| ComplianceModule | **Yes** | UUPS Proxy | Transfer restriction logic may need updates |
| TokenFactory | **Yes** | UUPS Proxy | May need to update deployment templates |
| TokenSale | **No** (immutable) | N/A | Sale terms are fixed per offering |
| ChefVesting | **No** (immutable) | N/A | Vesting terms are contractual commitments |
| DividendDistributor | **Yes** | UUPS Proxy | Distribution logic may be refined |
| CollateralVault | **Yes** | UUPS + Timelock | DeFi logic evolves; needs extra safety |
| RMUSD | **Yes** | UUPS + Timelock | Stablecoin may need upgrades |

**UUPS Proxy (EIP-1822):** Upgrade logic lives in the implementation contract, not the proxy. Smaller proxy bytecode, lower deployment cost. Uses OZ `UUPSUpgradeable`.

**TimelockController (OpenZeppelin):**
- 48-hour delay for parameter changes
- 72-hour delay for contract upgrades
- Emergency pause is immediate (no timelock)

**Reference:** [SPEC_CHANGES.md Section 4.5](SPEC_CHANGES.md), [RareSkills -- UUPS Proxy](https://www.rareskills.io/post/uups-proxy)

### 10.5 ERC20Snapshot for Dividend Distribution

`RMOTToken` will inherit `ERC20Snapshot` (OZ) to enable fair pro-rata dividend distribution:

1. Admin deposits revenue into `RevenueDistributor` and triggers `snapshot()` on the RMOT token
2. Snapshot records every holder's balance at that block
3. Each holder can claim their share: `(holderBalanceAtSnapshot / totalSupplyAtSnapshot) * epochRevenue`
4. Historical snapshots are immutable -- no retroactive manipulation

This prevents the "checkpoint bypass" attack vector identified by QuillAudits (AV-3).

**Reference:** [RareSkills -- ERC20 Snapshot](https://www.rareskills.io/post/erc20-snapshot)

### 10.6 EIP-1167 Minimal Proxy (Deferred)

**Status:** Deferred to post-launch optimization.

For future `TokenFactory` gas optimization: instead of deploying full contract bytecode for each restaurant, deploy a minimal proxy (~45 bytes) that delegates all calls to a single implementation. Saves ~90% deployment gas.

**Reference:** [RareSkills -- EIP-1167 Minimal Proxy](https://www.rareskills.io/post/eip-1167-minimal-proxy-standard)

### 10.7 EIP-712 Typed Data Signatures (Phase 2)

For reserve proofs -- off-chain financial data (NAV, revenue attestations) must be signed using EIP-712 typed data to prevent replay attacks and ensure data integrity:

```solidity
struct ReserveProof {
    uint256 timestamp;
    address assetAddress;        // RMOT contract address
    uint256 totalValueUSD;       // 18-decimal USD value
    uint256 circulatingShares;   // Total outstanding RMOT supply
    bytes32 docMerkleRoot;       // Merkle root of supporting documents
}
```

**Reference:** [SPEC_CHANGES.md Section 12.1](SPEC_CHANGES.md)

### 10.8 Merkle Proof Document Verification (Phase 2)

Legal documents, financial statements, and audit reports are batched using Merkle trees:
- Individual documents hashed and uploaded to IPFS
- Merkle root of all document hashes stored on-chain
- Anyone can verify document inclusion using `MerkleProof.verify()`
- Uses OpenZeppelin's `MerkleProof` library

### 10.9 Circuit Breakers

Per QuillAudits guidance, all financial contracts implement hard-coded circuit breakers:

```solidity
uint256 public constant MAX_DAILY_MINT = 1_000_000e18;        // Max RMUSD minted per day
uint256 public constant MAX_SINGLE_TRANSFER = 500_000e18;     // Max single RMOT transfer
uint256 public constant ORACLE_STALENESS_THRESHOLD = 86400;   // 24 hours
```

- `MAX_SINGLE_TRANSFER` prevents catastrophic single-transaction losses
- `ORACLE_STALENESS_THRESHOLD` prevents stale price data from being used in calculations
- `MAX_DAILY_MINT` prevents runaway minting in the event of an oracle compromise

---

## 11. Audit Readiness -- From Auditor's Point of View

This section documents how RMINT contracts address known attack vectors identified by leading security audit firms specializing in RWA and Permissioned Capital Market (PCM) protocols. Use this as a self-assessment checklist before engaging an external auditor.

### 11.1 RWA-Specific Attack Vectors (QuillAudits)

Source: [QuillAudits -- Top 10 RWA Attack Vectors Every Developer Must Watch](https://www.quillaudits.com/blog/rwa/top-10-rwa-attack-vectors) (January 2026)

| # | Attack Vector | Description | RMINT Mitigation | Status |
|---|---|---|---|---|
| AV-1 | Missing access controls on critical parameters | Unrestricted setters allow anyone to modify multi-sig thresholds, re-initialize contracts, or bypass ownership checks | All setters gated by `AccessControlEnumerable` roles. `ComplianceModule.setToken()` is one-time-only. No public initializers. | Done |
| AV-2 | Incomplete state resets in recovery | Recovery/cancellation leaves stale state, allowing execution after revocation | `forceTransfer()` uses `_bypassCompliance` flag that is set to `true` and reset to `false` atomically in the same function call. No dangling state. | Done |
| AV-3 | Checkpoint bypasses / accounting drifts | Mint/burn functions bypass checkpoint updates, causing manipulated votes or dividends | `ERC20Snapshot` (planned) routes all balance mutations through `_update()` which triggers snapshot checkpoints. No alternate mint/burn paths exist. | Planned |
| AV-4 | Private key compromise | Stolen admin keys drain treasury or manipulate contracts | Gnosis Safe multi-sig for all treasury operations. `TimelockController` (planned) on admin parameter changes. `REGULATOR_ROLE` can emergency-pause independently. | Planned |
| AV-5 | Unauthorized modifications to locking states | Anyone can lock/unlock tokens, causing DoS or compliance bypass | Only `COMPLIANCE_ROLE` can call `setLockup()` on `ComplianceModule`. Lockup expiry is checked in `canTransfer()` on every transfer. | Done |
| AV-6 | Incomplete freeze enforcement | Frozen accounts can still claim rewards, vote, or transfer via alternate paths | Freeze check is in `RMOTToken._update()` -- the single hook for ALL token movements (transfer, mint, burn). No code path bypasses this check. | Done |
| AV-7 | Bypass of lock checks in batch operations | Batch transfer functions skip per-item lock validation | No batch transfer function exists. All transfers (including multi-recipient distributions) go through individual `transfer()` calls which invoke `_update()`. | Done |
| AV-8 | Permanent asset locks from absent guardians | Deploying without guardians or removing all leads to permanent locks | Safe deployment requires minimum signers. `TokenFactory.deployRestaurantToken()` validates all addresses are non-zero. | Planned |
| AV-9 | Centralized oracle compromise | Single-point oracle feeds manipulated NAV data | Phase 2 oracle design: multi-sig update requirement, deviation threshold checks (`abs(newNAV - lastNAV) < maxDeviation`), staleness threshold (24h), EIP-712 signed proofs. | Planned |
| AV-10 | Double-charge in token splitting | Splitting operations pull fresh balances instead of repartitioning | Not applicable -- RMOT does not implement ERC-3525 semi-fungible splitting. Tokens are standard ERC-20 fungible. | N/A |

### 11.2 Permissioned Capital Market Vulnerabilities (Cyfrin)

Source: [Cyfrin -- Vulnerabilities in Permissioned Capital Market Protocols](https://www.cyfrin.io/blog/vulnerabilities-in-permissioned-capital-market-smart-contract-protocols) (February 2026)

Cyfrin identifies vulnerability classes specific to TradFi/RWA protocols based on private audit findings across institutional clients. RMINT is a Permissioned Capital Market protocol (KYC-gated, regulated securities) and these findings are directly applicable.

| # | Vulnerability Class | Description | RMINT Mitigation |
|---|---|---|---|
| PCM-1 | Tracking data corruption subverts compliance | Compliance hooks get incorrect data as inputs due to corrupted tracking data, causing silent regulatory violations | Single `_update()` hook in `RMOTToken` enforces all compliance checks. `ComplianceModule.transferred()` is called only from `_update()` via `onlyToken` modifier. No duplicate or orphaned tracking hooks. |
| PCM-2 | Admin actions result in inconsistent state | Force-cancel, force-redeem, or credential updates leave data points corrupted | `freezeAccount()`/`unfreezeAccount()` are atomic single-storage-write operations. `forceTransfer()` sets and resets `_bypassCompliance` in the same call. `IdentityRegistry.removeIdentity()` fully deletes the identity struct. |
| PCM-3 | Privilege misconfiguration and escalation | Missing admin functions for key compromise response; users direct output to non-KYC addresses; inherited public functions bypass access control | All transfers check `identityRegistry.isVerified()` for both sender and receiver in `_update()`. `AccessControlEnumerable` allows enumeration of all role holders for emergency revocation. Inherited ERC-20 functions (`transfer`, `transferFrom`, `mint`, `burn`) all route through `_update()`. |
| PCM-4 | Front-running | Users evade admin actions (freeze, force-redeem) by front-running with transfers | Compliance checks occur at execution time in `_update()`, not at approval time. Lockup is checked on every transfer, not just on initial grant. Frozen accounts cannot transfer even if they front-run the freeze. |
| PCM-5 | Precision loss in financial calculations | Mismatched decimal precision causes incorrect redemptions, fee calculations, or liquidity checks | RMOT uses 18 decimals (standard ERC-20). USDC (6 decimals) is normalized at the boundary: `normalizedAmount = usdcAmount * 1e12`. All internal math uses 18 decimals. Fees round against the user (round up). |
| PCM-6 | Missing overrides on inherited functions | Standard ERC-20/ERC-721 functions remain publicly callable without compliance checks | `RMOTToken._update()` overrides the internal transfer hook that `transfer()`, `transferFrom()`, `_mint()`, and `_burn()` all call. There is no path to move tokens without passing through compliance. |

### 11.3 Pre-Audit Readiness Checklist

Based on [QuillAudits Audit Readiness Checklist](https://www.quillaudits.com/blog/web3-security/smart-contract-audit-readiness-checklist) (February 2026). Complete all items before engaging an external auditor.

**1. Audit Scope Definition**
- [ ] Freeze code at a specific git commit hash
- [ ] Document branch name and repository link
- [ ] List all contracts in scope with file paths
- [ ] Provide testnet-deployed contract addresses (Base Sepolia)
- [ ] Specify Solidity compiler version (0.8.24) and optimizer settings

**2. Project Documentation**
- [ ] Architecture document: [BLOCKCHAIN_DEVELOPMENT.md](BLOCKCHAIN_DEVELOPMENT.md)
- [ ] Specification document: [LAUNCH_PLAN.md](LAUNCH_PLAN.md) (this file)
- [ ] Spec changes and decisions: [SPEC_CHANGES.md](SPEC_CHANGES.md)
- [ ] Token lifecycle flow diagrams
- [ ] Role and permission matrix

**3. Code Quality**
- [ ] NatSpec documentation on all `public` and `external` functions
- [ ] NatSpec on all interfaces
- [ ] Consistent formatting (Solidity style guide compliance)
- [ ] No unused imports, variables, or dead code
- [ ] Custom errors on all revert paths (no string reverts)
- [ ] Events emitted for all state-changing operations with indexed parameters

**4. Test Suite**
- [ ] Unit test coverage >95% (`forge coverage`)
- [ ] Every public/external function tested for expected behavior
- [ ] Every revert path tested with `vm.expectRevert()`
- [ ] Gas consumption benchmarked per function (`forge test --gas-report`)
- [ ] Edge cases tested: zero amounts, max uint256, zero address, re-entrancy attempts

**5. Advanced Testing (Nice-to-Have)**
- [ ] Fuzz tests for financial functions (TokenSale price calculation, RevenueDistributor pro-rata math)
- [ ] Invariant tests (total supply never changes after mint renounce, frozen accounts always blocked)
- [ ] Negative tests for all access control boundaries
- [ ] Integration tests covering full token lifecycle on Anvil

**6. Security Assumptions Document**
- [ ] List all trust assumptions (admin is trusted, oracle is honest, Safe signers are responsive)
- [ ] List known limitations and accepted risks
- [ ] List areas of concern where auditors should focus extra attention:
  - `_bypassCompliance` flag in `forceTransfer()` -- potential for misuse if `COMPLIANCE_ROLE` is compromised
  - `ComplianceModule.setToken()` one-time setter -- no recovery if wrong address is set
  - `TokenFactory` deploys all 3 contracts atomically -- partial deployment failure handling

### 11.4 Cyfrin Solodit Audit Checklist Categories

The [Cyfrin Solodit Checklist](https://solodit.cyfrin.io/checklist) contains ~380 individual audit items across multiple categories. Our contracts must pass checks in the following applicable categories:

| Category | Applicability | Key Checks |
|---|---|---|
| **Access Control** | All contracts | Role assignments correct, no unprotected setters, admin key rotation possible, no privilege escalation paths |
| **Reentrancy** | RMOTToken, TokenSale, ChefVesting, RevenueDistributor | All external calls after state changes (CEI), `nonReentrant` on functions with external calls or value transfers |
| **Front-Running** | TokenSale, RMOTToken | No approval race conditions, compliance checked at execution time, no sandwich attack vectors on token purchases |
| **Denial of Service** | All contracts | No unbounded loops, no external call dependencies that can block core functions, pause/unpause always available |
| **ERC-20 Compliance** | RMOTToken | `transfer`/`transferFrom`/`approve`/`allowance` behave per spec, `decimals()` returns 18, `totalSupply` is accurate |
| **Oracle Issues** | PriceOracle (Phase 2+) | Staleness checks, deviation bounds, multi-source validation, fallback on oracle failure |
| **Rug Pull Prevention** | All admin functions | Timelock on parameter changes, multi-sig on treasury, `MINTER_ROLE` renounced, no self-destruct |
| **Input Validation** | All contracts | Zero-address checks on all address params, amount > 0 checks, array length bounds |

**Full checklist:** [github.com/Cyfrin/audit-checklist](https://github.com/Cyfrin/audit-checklist)

### 11.5 Gas Optimization (Cyfrin TradFi PCM Guidance)

Source: [Cyfrin -- TradFi PCM Gas Optimization](https://www.cyfrin.io/blog/vulnerabilities-in-permissioned-capital-market-smart-contract-protocols)

TradFi/RWA contracts are especially "heavy" due to compliance armor and tracking hooks. The following optimizations are applied or planned:

| Optimization | Description | Status |
|---|---|---|
| **Storage packing** | Pack related variables into single 32-byte slots (e.g., IdentityRegistry `Identity` struct) | Planned |
| **Immutable variables** | Constructor-set values that never change use `immutable` (no SLOAD cost) | Done (`spvEntity`, `identityRegistry`, `complianceModule`) |
| **Custom errors** | Replace string reverts with custom errors (~200 gas savings per revert) | Planned |
| **Optimizer enabled** | Foundry optimizer at 200 runs with `via_ir = true` for stack-too-deep resolution | Done |
| **Fail fast** | Revert as early as possible before expensive storage reads | Partial (needs review) |
| **Cache storage reads** | Read storage once per transaction, pass to child functions | Partial (needs review) |
| **Avoid copying full structs** | Only load needed struct fields from storage to memory | Planned |
| **Calldata over memory** | Use `calldata` for read-only function parameters | Partial (needs review) |
| **No default initialization** | Don't initialize variables to 0/false (already the default) | Needs review |

---

## 12. Gnosis Safe Treasury Integration Plan

Each restaurant's RMOT token supply is held in a Gnosis Safe (Safe{Wallet}) multi-sig wallet that acts as the restaurant treasury. This section expands on the brief tasks in Section 2d and provides the full integration plan.

### 12.1 Architecture

```
Restaurant Onboarding Flow:

Admin UI ──► Backend API ──► Safe SDK (deploy Safe) ──► Safe{Wallet} Factory (on-chain)
                         └──► TokenFactory.sol ──────► RMOTToken + IdentityRegistry + ComplianceModule

Mint entire RMOT supply ──► Restaurant Treasury Safe (multi-sig)
                                      │
                    ┌─────────────────┼──────────────────┬──────────────────┐
                    ▼                 ▼                   ▼                  ▼
              TokenSale.sol    ChefVesting.sol      AI Engine Wallet   Performance Pool
              (30% Investor)   (30% Chef)          (30% AI)           (10% Strategic)
```

**Per-Restaurant Safe Configuration:**

| Parameter | Value |
|---|---|
| Signatories | RMINT Admin + Chef Representative + AI Agent Wallet |
| Threshold | 2-of-3 (configurable per restaurant) |
| Initial balance | 100% of restaurant RMOT supply |
| Responsibility | Execute allocation transactions (30/30/30/10 split) |

**Why Gnosis Safe:**
- Audited by multiple tier-1 firms (OpenZeppelin, G0 Group, Runtime Verification)
- $1T+ in total volume processed
- Native support on Base L2
- No custom Solidity needed -- use existing Safe factory contracts deployed on-chain
- SDK provides TypeScript integration for backend and frontend

### 12.2 SDK Integration Approach

Use the `@safe-global/protocol-kit` (v4+) and `@safe-global/api-kit` packages.

| Package | Purpose |
|---|---|
| `@safe-global/protocol-kit` | Deploy Safe wallets, create/sign/execute multi-sig transactions |
| `@safe-global/api-kit` | Propose transactions to Safe Transaction Service for off-chain signature collection |

**No custom Solidity is written for Safe integration.** We use Safe's audited factory contracts already deployed on Base:
- `SafeProxyFactory` -- deploys new Safe proxy instances
- `Safe` (singleton) -- implementation contract all proxies delegate to
- `MultiSend` -- batch multiple transactions into a single multi-sig approval

### 12.3 Deployment Flow (Restaurant Onboarding)

Step-by-step flow when a new restaurant is tokenized:

**Step 1: Admin Submits Restaurant Data**
- Admin fills restaurant onboarding form in the UI
- Data includes: restaurant name, valuation, RMOT supply, signatories (admin + chef + AI agent addresses), vesting parameters

**Step 2: Deploy Restaurant Treasury Safe**
```typescript
import Safe, { SafeFactory } from '@safe-global/protocol-kit';

const safeFactory = await SafeFactory.init({ provider, signer });
const safeAccountConfig = {
  owners: [adminAddress, chefAddress, aiAgentAddress],
  threshold: 2
};
const safeSdk = await safeFactory.deploySafe({ safeAccountConfig });
const treasuryAddress = await safeSdk.getAddress();
```

**Step 3: Deploy RMOT Contract Suite**
- Backend calls `TokenFactory.deployRestaurantToken()` with the Safe address as the SPV entity / initial mint recipient
- TokenFactory deploys: `RMOTToken`, `IdentityRegistry`, `ComplianceModule`

**Step 4: Mint Initial Supply to Safe**
- `RMOTToken` constructor mints the entire supply to the Safe address (the `to` parameter for initial `_mint()`)

**Step 5: Renounce MINTER_ROLE**
- Call `RMOTToken.renounceRole(MINTER_ROLE, factoryAddress)` to make supply immutable
- Per SPEC_CHANGES.md Section 4.3

**Step 6: Allocate Tokens via Multi-Sig Transactions**
The Safe executes a series of ERC-20 `transfer()` calls to distribute the supply:

```typescript
import { MetaTransactionData } from '@safe-global/safe-core-sdk-types';

const allocations: MetaTransactionData[] = [
  {
    to: rmotTokenAddress,
    value: '0',
    data: rmotToken.interface.encodeFunctionData('transfer', [tokenSaleAddress, totalSupply * 30n / 100n])
  },
  {
    to: rmotTokenAddress,
    value: '0',
    data: rmotToken.interface.encodeFunctionData('transfer', [chefVestingAddress, totalSupply * 30n / 100n])
  },
  {
    to: rmotTokenAddress,
    value: '0',
    data: rmotToken.interface.encodeFunctionData('transfer', [aiEngineWallet, totalSupply * 30n / 100n])
  },
  {
    to: rmotTokenAddress,
    value: '0',
    data: rmotToken.interface.encodeFunctionData('transfer', [perfPoolAddress, totalSupply * 10n / 100n])
  }
];

const safeTx = await safeSdk.createTransaction({ transactions: allocations });
// Requires 2-of-3 signatures before execution
```

**Step 7: Record in Database**
- Store all contract addresses + Safe address in `restaurant_contracts` table
- Link to restaurant ID for frontend queries

### 12.4 Local Testing Strategy (Anvil)

Gnosis Safe factory contracts are not deployed on Anvil by default. Local testing strategy:

| Environment | Safe Approach |
|---|---|
| **Anvil (local)** | Simulate Safe as a regular EOA (the SPV treasury address in `DeployLocal.s.sol`). Multi-sig behavior is not tested. |
| **Tenderly Virtual TestNet** | Fork Base Sepolia which has Safe factories. Full SDK integration can be tested. |
| **Base Sepolia (testnet)** | Full Safe deployment and multi-sig flow. Production-equivalent testing. |

For the Anvil environment, the `DeployLocal.s.sol` script already mints tokens to a "treasury" EOA address, simulating what the Safe would hold. The multi-sig transaction flow is tested at the Tenderly and Base Sepolia tiers.

### 12.5 Frontend Components

**File:** `src/features/restaurant-hub/SAFEContract.tsx`

| Component/Feature | Description |
|---|---|
| **Safe Dashboard** | Display Safe ETH balance, RMOT token holdings, signer list, threshold |
| **Allocation Proposals** | Admin creates a multi-sig transaction to allocate tokens to TokenSale/Vesting/AI/PerfPool |
| **Approve/Reject** | Each signer connects wallet and signs (or rejects) pending proposals |
| **Execute** | Once threshold signatures collected, any signer can execute the transaction on-chain |
| **Transaction History** | Fetch from Safe Transaction Service API -- shows executed/pending/rejected transactions |

**SDK Usage in Frontend:**
```typescript
import SafeApiKit from '@safe-global/api-kit';
import Safe from '@safe-global/protocol-kit';

// List pending transactions
const apiKit = new SafeApiKit({ chainId: 8453n }); // Base mainnet
const pendingTxs = await apiKit.getPendingTransactions(safeAddress);

// Sign a pending transaction
const safeSdk = await Safe.init({ provider, signer, safeAddress });
const signature = await safeSdk.signTransaction(safeTx);
await apiKit.confirmTransaction(safeTxHash, signature.data);
```

### 12.6 Production Security

| Concern | Mitigation |
|---|---|
| Safe contracts vulnerability | Safe contracts are audited by OpenZeppelin, G0 Group, Runtime Verification. No custom Safe modules used. |
| Signer key compromise | 2-of-3 threshold means single key compromise is insufficient. Signer rotation process documented. |
| All signers compromised | `REGULATOR_ROLE` (held separately) can `emergencyPause()` the RMOT token globally, freezing all transfers including from the Safe. |
| Safe deployment failure | Deployment is a separate step before token deployment. If Safe deployment fails, token deployment is not attempted. |
| Wrong Safe address in RMOT | `spvEntity` is `immutable` in `RMOTToken` -- set once in constructor. TokenFactory validates non-zero. Recovery requires new RMOT deployment. |
| Signer unavailability | If a signer becomes permanently unavailable, remaining 2 signers can still execute (2-of-3). Admin can propose adding a replacement signer via Safe's `addOwnerWithThreshold()`. |

### 12.7 Token Lifecycle with Safe (End-to-End)

```
1. DEPLOY
   Admin UI → Backend → Safe SDK → Deploy Safe(admin, chef, ai, threshold=2)
                      → TokenFactory → Deploy RMOT + IdentityRegistry + ComplianceModule
                      → RMOT.mint(totalSupply) → Safe Treasury

2. RENOUNCE MINTER
   Backend → RMOT.renounceRole(MINTER_ROLE, factory)
   (Supply is now permanently fixed)

3. ALLOCATE (Multi-Sig)
   Safe Treasury ──[2-of-3 sign]──► TokenSale.sol    (30%)
                 ──[2-of-3 sign]──► ChefVesting.sol   (30%)
                 ──[2-of-3 sign]──► AI Engine Wallet   (30%)
                 ──[2-of-3 sign]──► Performance Pool   (10%)

4. INVESTOR PURCHASE
   Investor → KYC → IdentityRegistry.registerIdentity()
   Investor → TokenSale.purchase(usdcAmount)
   TokenSale → RMOT.transfer(investor, tokenAmount)  [compliance checked]

5. CHEF VESTING
   Time passes → Chef → ChefVesting.claim()
   ChefVesting → RMOT.transfer(chef, vestedAmount)   [compliance checked]

6. REVENUE DISTRIBUTION
   Admin → RevenueDistributor.depositRevenue(usdcAmount)
   RMOT.snapshot()  [records all holder balances]
   Holders → RevenueDistributor.claimDividend(epochId)
   RevenueDistributor → USDC.transfer(holder, proRataShare)
```

---

## Appendix: Contract Architecture Diagram

```
                    ┌─────────────────────┐
                    │   TokenFactory.sol   │
                    │  (Deploy per-rest.)  │
                    └──────────┬──────────┘
                               │ deploys
              ┌────────────────┼────────────────┐
              ▼                ▼                 ▼
    ┌─────────────────┐ ┌──────────────┐ ┌──────────────────┐
    │  RMOTToken.sol  │ │IdentityReg. │ │ComplianceModule  │
    │  (ERC-3643)     │◄┤  .sol        │ │  .sol            │
    │  Per restaurant │ │ KYC registry │ │ Transfer rules   │
    └────────┬────────┘ └──────────────┘ └──────────────────┘
             │
    ┌────────┼────────────────┬──────────────────┐
    ▼        ▼                ▼                   ▼
┌────────┐ ┌────────────┐ ┌──────────────┐ ┌──────────────┐
│TokenSale│ │ChefVesting │ │RevenueDist.  │ │ Safe (Gnosis)│
│  .sol   │ │  .sol      │ │  .sol        │ │ Treasury     │
│ Inv 30% │ │ Chef 30%   │ │ 30/30/30/10  │ │ Multi-sig    │
└─────────┘ └────────────┘ └──────────────┘ └──────────────┘

                    Phase 3 (RMUSD):
    ┌──────────┐ ┌────────────┐ ┌──────────────┐
    │RMUSD.sol │ │Collateral  │ │Liquidation   │
    │ ERC-20   │◄┤Vault.sol   │ │Engine.sol    │
    │          │ │ ERC-4626   │ │              │
    └──────────┘ └──────┬─────┘ └──────────────┘
                        │
                  ┌─────┴──────┐
                  │PriceOracle │
                  │  .sol      │
                  │ Chainlink  │
                  └────────────┘
```

---

**Next Step:** Begin Phase 1a -- Database Layer setup.
