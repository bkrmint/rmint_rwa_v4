# RMINT Specification Changes: aistudio.md v0.8 -> Production Alignment

**Date:** February 17, 2026
**Purpose:** Document all required changes to `docs/aistudio.md` (v0.8) to align with the `docs/LAUNCH_PLAN.md` and QuillAudits RWA System Design best practices. This document does NOT modify the original spec -- it serves as a change log and decision record.

---

## Table of Contents

1. [Critical Changes (Must Fix Before Phase 1)](#1-critical-changes-must-fix-before-phase-1)
2. [Token Standard Changes](#2-token-standard-changes)
3. [Authentication & Identity Changes](#3-authentication--identity-changes)
4. [Smart Contract Architecture Changes](#4-smart-contract-architecture-changes)
5. [Database Schema Changes](#5-database-schema-changes)
6. [API Endpoint Changes](#6-api-endpoint-changes)
7. [RMUSD Stablecoin Phasing Changes](#7-rmusd-stablecoin-phasing-changes)
8. [Legal & Compliance Additions](#8-legal--compliance-additions)
9. [Chain & Deployment Changes](#9-chain--deployment-changes)
10. [Feature Priority Reordering](#10-feature-priority-reordering)
11. [Removed or Deferred Features](#11-removed-or-deferred-features)
12. [New Additions Not in Original Spec](#12-new-additions-not-in-original-spec)

---

## 1. Critical Changes (Must Fix Before Phase 1)

These are contradictions, gaps, or incorrect assumptions in `aistudio.md` that will block development.

### 1.1 Replace Clerk with Alchemy Account Kit

**Current spec (aistudio.md):** References Clerk for authentication and Privy for wallet connection throughout the API and frontend sections. The database schema has `clerkUserId` columns. API authentication references "Clerk session tokens."

**Current codebase:** Already uses Alchemy Account Kit (`@account-kit/react`, `@account-kit/infra`) for authentication. No Clerk or Privy packages are installed.

**Required change:**
- Replace ALL references to `Clerk` with `Alchemy Account Kit`
- Replace ALL references to `Privy` wallet connection with Account Kit's built-in wallet (ERC-4337 smart accounts)
- Database: Rename `clerkUserId` -> `walletAddress` (primary identifier is the user's smart account address)
- API auth: Replace "Clerk session tokens" with "Alchemy Account Kit session / cookie-based auth"
- Remove Clerk webhook endpoints
- The session verification uses `alchemy-account-state` cookie + `rmint-platform-role` cookie (already implemented in `src/middleware.ts`)

**Impact:** Database schema, all API endpoints, middleware, session management

### 1.2 Target Chain: Specify Base Sepolia for Testnet

**Current spec:** Says "Base L2" but does not distinguish testnet from mainnet deployment.

**Current codebase:** Configured for Sepolia (Ethereum testnet), not Base Sepolia.

**Required change:**
- Phase 1-3: Deploy to **Base Sepolia** testnet (chain ID: 84532)
- Phase 4: Deploy to **Base Mainnet** (chain ID: 8453)
- Update `src/config.ts` from `chain: sepolia` to `chain: baseSepolia`
- All contract addresses in the spec should note which network they target
- Add RPC endpoints: `https://base-sepolia.g.alchemy.com/v2/{API_KEY}` (testnet), `https://base-mainnet.g.alchemy.com/v2/{API_KEY}` (mainnet)

### 1.3 Alchemy API Key Exposure

**Current codebase:** `src/config.ts` has hardcoded API key `"3EZj8Q5qYWh_OpS6J_9FV"`.

**Required change:**
- Move to environment variable: `process.env.NEXT_PUBLIC_ALCHEMY_API_KEY`
- Add to `.env.example`
- Note in spec: all API keys must be in environment variables, never hardcoded

### 1.4 Missing `.env.example` File

**Current spec:** No mention of required environment variables.

**Required change:** Add a section to the spec listing all required environment variables:

```
# Database
DATABASE_URL=postgresql://...@...neon.tech/rmint?sslmode=require

# Alchemy
NEXT_PUBLIC_ALCHEMY_API_KEY=
ALCHEMY_PRIVATE_KEY=

# Firebase
NEXT_PUBLIC_FIREBASE_API_KEY=
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=
NEXT_PUBLIC_FIREBASE_PROJECT_ID=
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=
FIREBASE_ADMIN_SERVICE_ACCOUNT=

# KYC Provider
KYC_PROVIDER_API_KEY=
KYC_PROVIDER_WEBHOOK_SECRET=

# Contract Addresses (per chain)
NEXT_PUBLIC_TOKEN_FACTORY_ADDRESS=
NEXT_PUBLIC_IDENTITY_REGISTRY_ADDRESS=
NEXT_PUBLIC_USDC_ADDRESS=

# Feature Flags
NEXT_PUBLIC_ENABLE_RMUSD=false
NEXT_PUBLIC_ENABLE_DEX=false
NEXT_PUBLIC_ENABLE_RMIX=false
```

---

## 2. Token Standard Changes

### 2.1 Adopt ERC-3643 (T-REX) as Primary Standard

**Current spec (aistudio.md):** Says "ERC20, potentially ERC3643" -- noncommittal.

**Required change per QuillAudits & launch plan:** Commit to **ERC-3643** as the primary standard for RMOT tokens. This is critical because:

- ERC-3643 has a built-in **Identity Registry** for KYC/whitelist management
- Transfer hooks (`_beforeTokenTransfer`) are native to the standard
- Jurisdiction-based restrictions are built in
- Freeze, pause, and force-transfer capabilities are standard
- $28B+ tokenized using this standard -- it's the industry standard for regulated securities
- Reference: [ERC-3643 docs](https://docs.erc3643.org/)

**Spec section to update:** Section 3A "Token Creation & Management"

**Change from:**
> "Equity tokens (ERC20, potentially ERC3643) for each restaurant..."

**Change to:**
> "Equity tokens (ERC-3643, T-REX standard) for each restaurant, with mandatory Identity Registry integration for on-chain KYC verification and jurisdiction-based transfer restrictions..."

**Impact on contracts:**
- `RMOT_[RestaurantID].sol` must implement the full T-REX interface:
  - Inherits from `Token` (T-REX ERC-3643 token)
  - Linked to `IdentityRegistry` contract
  - Linked to `ClaimTopicsRegistry` for required claim types
  - Linked to `TrustedIssuersRegistry` for authorized KYC providers
  - Linked to `Compliance` contract for transfer rules
- Factory must deploy the full T-REX suite per restaurant

### 2.2 RMDT (Debt Token) Standard

**Current spec:** Says "ERC20" for debt tokens.

**Required change:** Use **ERC-3643** for debt tokens as well (they are also securities), OR use **ERC-1400** with partitions if debt tranching (senior/mezzanine/junior) is implemented in Phase 1.

**Recommendation:** ERC-3643 for Phase 1 (single-tranche debt). Consider ERC-1400 partitions in Phase 2 if multi-tranche debt is needed.

### 2.3 Regulatory Lock-up: Per-Batch Tracking

**Current spec:** Uses a global `regulatoryLockupEndDate` on the RMOT contract.

**Gap identified in aistudio.md:** "Per-token-batch tracking mentioned but not detailed."

**Required change per SEC Reg D 506(c):**
- Lock-up is 12 months from date of **purchase** by each investor, not from token issuance
- The RMOT contract needs per-address lock-up tracking:

```solidity
mapping(address => uint256) public lockupExpiry;
// Set when tokens are transferred to investor via TokenSale
// lockupExpiry[investor] = block.timestamp + 365 days;
```

- This replaces the global `regulatoryLockupEndDate` approach
- Chef vesting tokens: lock-up starts from each vesting claim date
- Update all Flow 2.B and Flow 3 diagrams accordingly

---

## 3. Authentication & Identity Changes

### 3.1 On-Chain Identity Registry (New -- Not in Spec)

**Current spec:** KYC is off-chain only (Clerk + DB status check). No on-chain identity concept.

**Required change per QuillAudits:** Add an **on-chain Identity Registry** as per ERC-3643:

- `IdentityRegistry.sol` -- maps wallet addresses to verified identity claims
- `ClaimTopicsRegistry.sol` -- defines what claims are required (KYC, accredited investor, jurisdiction)
- `TrustedIssuersRegistry.sol` -- which entities can issue identity claims
- Identity claims are stored as on-chain attestations, not just DB flags

**New flow to add to spec:**

```
KYC Provider approves user
  -> Backend receives webhook
  -> Backend calls IdentityRegistry.registerIdentity(walletAddress, countryCode, kycHash)
  -> User's wallet is now whitelisted on-chain
  -> Token transfers automatically check IdentityRegistry before proceeding
```

**Impact:** This is a fundamental architectural addition. Every token transfer verifies on-chain identity status, not just cookie-based role checks.

### 3.2 Replace Cookie-Based Role Enforcement with On-Chain + Server-Side

**Current spec:** Role enforcement via cookies only.

**Current codebase:** `src/middleware.ts` checks `rmint-platform-role` cookie.

**Required change:**
- Keep cookie-based routing for UI navigation (fast UX)
- Add **server-side session verification** in all API routes (verify Alchemy session)
- Add **on-chain verification** for all blockchain operations (Identity Registry)
- Three-layer auth: Cookie (UI) + Session (API) + On-chain (contracts)

### 3.3 Accredited Investor Verification

**Current spec:** Not mentioned.

**Required change for Reg D 506(c):**
- Add a new claim type in `ClaimTopicsRegistry`: `ACCREDITED_INVESTOR`
- Integration with Verify Investor or Parallel Markets API
- Must be verified before investor can participate in token sales
- Claim must be renewed annually
- Add `accreditedInvestorStatus` and `accreditedVerifiedAt` to `kyc_submissions` table

---

## 4. Smart Contract Architecture Changes

### 4.1 Add SPV Reference to RMOT Contract

**Current spec:** No SPV reference in contract.

**Required change per QuillAudits legal mapping:**

```solidity
// Add to RMOT contract
address public immutable spvEntity;           // SPV LLC address
string public constant PSA_HASH = "ipfs://..."; // Private Placement Memorandum hash
string public constant OA_HASH = "ipfs://...";  // Operating Agreement hash
```

- Every RMOT contract must reference its SPV's legal documents
- Documents are pinned to IPFS, hashes are immutable in contract
- This creates the legally required link between token and real-world entity

### 4.2 Emergency Provisions (New -- Not in Spec)

**Current spec:** No emergency controls beyond basic pause.

**Required change per QuillAudits:**

```solidity
// Add to RMOT contract
function emergencyPause() external onlyRole(REGULATOR_ROLE);
function forceFreeze(address account, uint256 amount) external onlyRole(COMPLIANCE_ROLE);
function forceTransfer(address from, address to, uint256 amount) external onlyRole(COMPLIANCE_ROLE);
function migrateCustodian(address newCustodian) external onlyRole(DEFAULT_ADMIN_ROLE);
```

- `REGULATOR_ROLE` can pause all transfers globally
- `COMPLIANCE_ROLE` can freeze specific accounts (AML requirement)
- `forceTransfer` is needed for legal recovery scenarios (court orders)
- `migrateCustodian` for custodian failure scenarios
- All emergency actions emit events for audit trail

### 4.3 MINTER_ROLE Restriction After Initial Mint

**Gap identified in aistudio.md:** "After initial mint, minting capability should be restricted/renounced, but details are incomplete."

**Required change:**
- After the initial total supply is minted to the Restaurant Treasury Safe, the `MINTER_ROLE` should be **renounced** on the RMOT contract
- This makes the supply immutable (no additional tokens can ever be minted)
- Add this as an explicit step in Flow 1 (Restaurant Onboarding):

```
Step 3.5 (NEW): After initial mint to Treasury Safe, call:
  RMOT_Factory -> RMOT_Restaurant.renounceRole(MINTER_ROLE, RMOT_Factory.address)
```

### 4.4 Decimal Precision Standardization

**Gap identified in aistudio.md:** "Price Oracle precision (1e8 vs 1e18) needs clarification."

**Required change:**
- RMOT tokens: 18 decimals (standard ERC-20)
- RMUSD: 18 decimals
- USDC on Base: 6 decimals (standard USDC)
- Price Oracle: Return values in **18 decimals** (USD value with 18 decimal precision)
- All internal calculations use 18 decimals, convert USDC at interface boundary

```solidity
// When accepting USDC payment in TokenSale:
uint256 normalizedAmount = usdcAmount * 1e12; // Convert 6 decimals to 18
```

### 4.5 Contract Upgradeability Decision

**Current spec:** References "OpenZeppelin Upgradeable contracts" but details are incomplete.

**Required change -- make explicit decision:**

| Contract | Upgradeable? | Rationale |
|---|---|---|
| RMOT Token | **No** (immutable) | Investors need assurance token logic won't change |
| IdentityRegistry | **Yes** (UUPS proxy) | Compliance rules may evolve |
| ComplianceModule | **Yes** (UUPS proxy) | Regulations change |
| TokenSale | **No** (immutable) | Sale terms are fixed per offering |
| ChefVesting | **No** (immutable) | Vesting terms are contractual commitments |
| TokenFactory | **Yes** (UUPS proxy) | May need to update deployment templates |
| DividendDistributor | **Yes** (UUPS proxy) | Distribution logic may be refined |
| CollateralVault | **Yes** (UUPS proxy with timelock) | DeFi logic evolves |
| RMUSD | **Yes** (UUPS proxy with timelock) | Stablecoin may need upgrades |

- All upgradeable contracts must use **timelock** (48-72 hour delay) for governance
- Immutable contracts are deployed once per restaurant -- terms are fixed

### 4.6 Add ReentrancyGuard to All Financial Contracts

**Not in spec.**

**Required change:** All contracts handling funds must inherit `ReentrancyGuard`:
- TokenSale
- DividendDistributor
- CollateralVault
- StabilityModule
- LiquidationEngine
- RMUSDStakingPool

---

## 5. Database Schema Changes

### 5.1 Rename `clerkUserId` to `walletAddress`

**Current spec:** `users` table has `clerkUserId`.

**Change:**

```
users table:
  - Remove: clerkUserId
  - Add: wallet_address (TEXT, UNIQUE, NOT NULL) -- smart account address
  - Add: eoa_address (TEXT) -- underlying EOA if available
  - Keep: email, role, etc.
```

### 5.2 Add On-Chain Identity Tracking

**New columns for `kyc_submissions` table:**

```
kyc_submissions table:
  - Add: on_chain_registered (BOOLEAN, DEFAULT false)
  - Add: on_chain_tx_hash (TEXT) -- tx that registered identity on-chain
  - Add: identity_registry_address (TEXT) -- which registry
  - Add: accredited_investor_status (ENUM: 'not_verified', 'pending', 'verified', 'expired')
  - Add: accredited_verified_at (TIMESTAMP)
  - Add: accredited_expires_at (TIMESTAMP)
  - Add: country_code (VARCHAR(2)) -- ISO country code for jurisdiction checks
```

### 5.3 Add Contract Deployment Tracking

**New table (not in current schema):**

```sql
CREATE TABLE contract_deployments (
  id UUID PRIMARY KEY,
  restaurant_id UUID REFERENCES restaurants(id),
  contract_type VARCHAR(50) NOT NULL, -- 'rmot', 'identity_registry', 'compliance', 'token_sale', 'vesting', 'safe', 'dividend_distributor'
  contract_address TEXT NOT NULL,
  chain_id INTEGER NOT NULL,
  deployment_tx_hash TEXT NOT NULL,
  deployer_address TEXT NOT NULL,
  constructor_args JSONB, -- stored for verification
  abi_version VARCHAR(20),
  is_verified BOOLEAN DEFAULT false, -- verified on block explorer
  deployed_at TIMESTAMP NOT NULL,
  created_at TIMESTAMP DEFAULT NOW()
);
```

### 5.4 Add SPV Legal Entity Tracking

**New table (not in current schema):**

```sql
CREATE TABLE legal_entities (
  id UUID PRIMARY KEY,
  restaurant_id UUID REFERENCES restaurants(id),
  entity_name VARCHAR(255) NOT NULL, -- "Bistro Nouveau SPV LLC"
  entity_type VARCHAR(50) NOT NULL, -- 'spv_llc', 'series_llc', 'parent'
  jurisdiction VARCHAR(50) NOT NULL, -- 'Delaware', 'Wyoming', etc.
  ein VARCHAR(20), -- Employer Identification Number
  formation_date DATE,
  ppm_ipfs_hash TEXT, -- Private Placement Memorandum
  operating_agreement_ipfs_hash TEXT,
  subscription_agreement_template_ipfs_hash TEXT,
  status VARCHAR(20) DEFAULT 'active', -- 'active', 'dissolved', 'suspended'
  created_at TIMESTAMP DEFAULT NOW()
);
```

### 5.5 Add Transaction Event Indexing

**Change to `transactions_log` table:**

```
transactions_log table:
  - Add: block_number BIGINT
  - Add: log_index INTEGER
  - Add: event_name VARCHAR(100) -- 'TokensPurchased', 'DividendClaimed', etc.
  - Add: event_args JSONB -- decoded event arguments
  - Add: chain_id INTEGER
  - Change: tx_hash -> must be NOT NULL and INDEXED
```

### 5.6 Add Feature Flags Table

**New table (referenced in spec but not in schema):**

```sql
CREATE TABLE feature_flags (
  id VARCHAR(50) PRIMARY KEY, -- 'rmusd_enabled', 'dex_enabled', etc.
  enabled BOOLEAN DEFAULT false,
  config JSONB, -- additional config per feature
  updated_at TIMESTAMP DEFAULT NOW()
);
```

---

## 6. API Endpoint Changes

### 6.1 Replace Clerk Auth with Alchemy Session Auth

**All API endpoints:** Change authentication from Clerk session tokens to Alchemy Account Kit session verification.

**New auth middleware pattern:**

```typescript
// src/app/api/middleware.ts (conceptual)
async function verifyAuth(request: Request) {
  const accountState = request.cookies.get('alchemy-account-state');
  const role = request.cookies.get('rmint-platform-role');
  // Verify session validity with Alchemy
  // Return { walletAddress, role }
}
```

### 6.2 Add Contract Interaction Endpoints

**New endpoints not in spec:**

```
POST /api/v1/admin/restaurants/:id/deploy-contracts
  - Triggers the full contract deployment flow (Factory -> Safe -> RMOT -> Vesting)
  - Returns deployed contract addresses
  - Only callable by admin role

POST /api/v1/admin/restaurants/:id/register-identity
  - Registers a user's identity on the IdentityRegistry
  - Called after KYC approval
  - Requires wallet_address and country_code

POST /api/v1/admin/restaurants/:id/set-break-even
  - Sets the break-even flag on the RMOT contract
  - Triggers vesting clock for chefs

GET /api/v1/contracts/:chainId/:address/events
  - Returns indexed events for a specific contract
  - Supports pagination and filtering by event name
```

### 6.3 Add Webhook Endpoints

**New endpoints:**

```
POST /api/webhooks/kyc
  - Receives KYC provider callbacks (Sumsub/Synaps)
  - Updates kyc_submissions status
  - Triggers on-chain identity registration if approved

POST /api/webhooks/alchemy
  - Receives Alchemy Notify webhooks for transaction monitoring
  - Updates transactions_log and investor_holdings
```

### 6.4 API Base Path

**Current spec:** `/api/v1`

**Current codebase:** `/api` (Next.js App Router convention)

**Required change:** Standardize to `/api` (drop the `/v1` prefix). Next.js App Router routes map directly to the filesystem. Versioning can be handled via headers if needed later.

---

## 7. RMUSD Stablecoin Phasing Changes

### 7.1 Defer RMUSD to Phase 3

**Current spec:** RMUSD is treated as a co-equal system alongside the RWA platform, implied to launch simultaneously.

**Required change per launch plan:**

| Phase | Settlement | RMUSD Status |
|---|---|---|
| Phase 1-2 | USDC on Base | RMUSD not deployed |
| Phase 3 | RMUSD + USDC | RMUSD launched after token market exists |

**Impact on spec:**
- All token sale flows (Flow 2.B) should use **USDC** as the primary payment currency in Phase 1-2
- Remove RMUSD discount logic from Phase 1 TokenSale contract (add in Phase 3)
- Dividend distributions in Phase 1-2 are paid in **USDC**, not RMUSD
- The CollateralVault, PriceOracle, LiquidationEngine, StabilityModule, and RMUSDStakingPool are all Phase 3 contracts

**Spec sections to defer:**
- Flow 5 (Collateralizing RMOTs to Mint RMUSD) -> Phase 3
- Flow 6 (Repaying RMUSD Debt) -> Phase 3
- Flow 7 (Liquidation) -> Phase 3
- Sub-Flow 2.A.1 (Swap stablecoins for RMUSD) -> Phase 3
- Sub-Flow 2.A.2 (Mint RMUSD with RMOT collateral) -> Phase 3

### 7.2 RMUSD Bootstrapping Problem

**Not addressed in spec.**

**New section needed:** RMUSD requires these preconditions before launch:

1. **Price Discovery:** At least 3-5 restaurants tokenized with functioning secondary market or oracle pricing
2. **Oracle Infrastructure:** Chainlink Automation + custom restaurant data feeds operational
3. **Legal Opinion:** Separate legal analysis on whether RMUSD (backed by security tokens) is itself a security
4. **Overcollateralization Buffer:** Minimum 150% collateral ratio, with 15-20% USDC/T-Bill buffer for liquidity
5. **Audit Completion:** RMUSD contracts must pass security audit before mainnet deployment

---

## 8. Legal & Compliance Additions

### 8.1 SPV Structure (New Section)

**Not in spec.**

**Add new section to spec:**

Each tokenized restaurant requires:
- A **Special Purpose Vehicle (SPV)** -- typically a Delaware LLC or Series LLC
- The SPV is the legal entity that:
  - Holds the restaurant assets or lease
  - Issues the economic rights represented by RMOT tokens
  - Is the counterparty to the Operating Agreement
  - Has a bank account for fiat operations
- The RMOT token contract references the SPV via `immutable spvEntity`
- All legal documents (PPM, Operating Agreement, Subscription Agreement) are hashed and stored on IPFS with references in the smart contract

### 8.2 Reg D 506(c) Compliance Requirements (New Section)

**Not in spec.**

**Add new section:**

- Form D filing with SEC within 15 days of first sale per restaurant
- Accredited investor verification required (not just KYC)
- 12-month transfer restriction (lock-up) enforced on-chain
- Bad actor disqualification checks
- Blue Sky filings per state
- Subscription agreement must be signed (DocuSign integration or on-chain signature)
- Investment limits and suitability checks
- Anti-money laundering (AML) program

### 8.3 Transfer Agent Considerations

**Not in spec.**

**Add new consideration:** For Reg D securities, a registered transfer agent may be required. Options:
- Securitize as transfer agent + technology provider
- tZERO ATS for secondary trading
- Self-administered (complex, higher legal risk)

---

## 9. Chain & Deployment Changes

### 9.1 Foundry Over Hardhat

**Current spec:** Does not specify smart contract development framework.

**Required change:** Use **Foundry** (not Hardhat) for smart contract development:
- Faster compilation and testing
- Native Solidity testing (no JavaScript)
- Built-in fuzzing
- Better gas profiling
- Industry-standard for security-critical projects

### 9.2 Contract Verification

**Not in spec.**

**Add:** All contracts must be verified on Basescan (Base block explorer) immediately after deployment. Foundry's `forge verify-contract` command should be part of the deployment script.

### 9.3 Deployment Script Standards

**Not in spec.**

**Add:** All deployments must use Foundry scripts (`script/Deploy.s.sol`) with:
- Deterministic deployment (CREATE2 where possible)
- Deployment logs stored in `deployments/{chainId}.json`
- Post-deployment verification step
- Addresses registered in a central `AddressRegistry.sol` contract

---

## 10. Feature Priority Reordering

**Current spec:** Presents all features as co-equal, no phasing.

**Required change:** Explicit phasing per launch plan:

### Phase 1 (Weeks 1-4) -- Build:
1. Database (Neon + Drizzle)
2. Core API routes (auth, KYC, restaurants)
3. RMOT Token + IdentityRegistry + ComplianceModule + TokenFactory (Foundry)
4. Wagmi/Viem integration + contract hooks
5. Firebase Storage for KYC documents

### Phase 2 (Weeks 5-8) -- Core Flows:
1. KYC pipeline (provider integration + on-chain registration)
2. TokenSale contract + investor purchase flow
3. ChefVesting contract + chef claiming flow
4. Safe (Gnosis) treasury integration
5. DividendDistributor + revenue distribution flow

### Phase 3 (Weeks 9-12) -- DeFi:
1. RMUSD stablecoin + CollateralVault
2. PriceOracle + AI data feed
3. LiquidationEngine
4. StabilityModule
5. RMUSDStakingPool (ERC-4626)
6. RMINT DEX (if secondary market needed)
7. RMIX index token

### Phase 4 (Weeks 13-16) -- Launch:
1. Legal structure finalization
2. Smart contract audit
3. Testnet -> Mainnet migration
4. Pilot restaurant launch

---

## 11. Removed or Deferred Features

These features are in `aistudio.md` but should be explicitly deferred or removed.

### 11.1 Deferred to Post-Launch

| Feature | Spec Reference | Reason |
|---|---|---|
| RMINT DEX (AMM) | Flow 8 | Requires deep liquidity; use external DEXs first |
| RMIX Index Token | Flow 9 | Requires multiple tokenized restaurants |
| Stability Pool | Section on RMUSD utilities | Advanced mechanism; basic liquidation first |
| RMDT multi-tranche debt | Debt Tranching section | Single-tranche debt first; add tranches when needed |
| AI-driven dynamic dividends | "AI-Influenced Dynamic Payouts" | Governance complexity; fixed dividends first |
| Portfolio diversification fund | "On-Chain PE Fund" | Requires RMIX, multiple restaurants |
| Restaurant customer RMUSD payments | "Restaurant Customers Paying with RMUSD" | Requires POS integration, RMUSD launch |
| AI Menu Pricing Engine | "AI-Driven Daily Menu & Pricing" | Complex POS integration |
| Interactive Financial Projection Engine | Lines 7300+ | Nice-to-have; focus on core flows |

### 11.2 Removed (Conflicting with Architecture)

| Feature | Reason |
|---|---|
| Clerk integration | Replaced by Alchemy Account Kit (already in codebase) |
| Privy wallet connection | Replaced by Account Kit smart accounts |
| `/api/v1` prefix | Using Next.js App Router `/api` convention |

---

## 12. New Additions Not in Original Spec

These items are required by QuillAudits RWA standards and SEC compliance but are not mentioned in `aistudio.md`.

### 12.1 EIP-712 Typed Data for Reserve Proofs

Per QuillAudits, all off-chain data flowing on-chain must use EIP-712 typed data signatures:

```solidity
struct ReserveProof {
    uint256 timestamp;
    address assetAddress;        // RMOT contract address
    uint256 totalValueUSD;       // 18-decimal USD value
    uint256 circulatingShares;   // Total outstanding RMOT supply
    bytes32 docMerkleRoot;       // Merkle root of supporting documents
}
```

This should be added to the Oracle section of the spec.

### 12.2 Merkle Proof Document Verification

Legal documents, financial statements, and audit reports should be batched using Merkle trees:
- Individual documents hashed and uploaded to IPFS
- Merkle root of all document hashes stored on-chain
- Anyone can verify document inclusion using `MerkleProof.verify()`

### 12.3 Event Indexing Infrastructure

The spec does not adequately address how on-chain events are synced to the database. Add:

- **Alchemy Notify** webhooks for transaction monitoring (already using Alchemy)
- Alternatively: **Ponder** or **Envio** for event indexing
- All contract events must be indexed and stored in `transactions_log`
- Used for: portfolio balances, transaction history, admin dashboards

### 12.4 Circuit Breakers

Per QuillAudits, all financial contracts should have circuit breakers:

```solidity
uint256 public constant MAX_DAILY_MINT = 1_000_000e18; // Max RMUSD minted per day
uint256 public constant MAX_SINGLE_TRANSFER = 500_000e18; // Max single RMOT transfer
uint256 public constant ORACLE_STALENESS_THRESHOLD = 86400; // 24 hours
```

### 12.5 Multi-sig Timelock for Admin Operations

All admin operations on production contracts should go through a timelock:
- 48-hour delay for parameter changes
- 72-hour delay for contract upgrades
- Emergency pause is immediate (no timelock)
- Implemented via OpenZeppelin's `TimelockController`

### 12.6 Bug Bounty Program

Not in spec. Add:
- Set up Immunefi bug bounty after audit
- Severity-based payouts (Critical: up to $50K, High: up to $10K)
- Scope: all deployed smart contracts

---

## Summary of Changes by Priority

### P0 -- Must fix before any development:
1. Replace Clerk -> Alchemy Account Kit (Section 1.1)
2. Commit to ERC-3643 token standard (Section 2.1)
3. Add on-chain Identity Registry (Section 3.1)
4. Add SPV references to contracts (Section 4.1)
5. Fix chain config (Sepolia -> Base Sepolia) (Section 1.2)
6. Move API keys to env vars (Section 1.3)
7. Defer RMUSD to Phase 3 (Section 7.1)

### P1 -- Must fix before Phase 2:
1. Add emergency provisions to contracts (Section 4.2)
2. Per-address lock-up tracking (Section 2.3)
3. Accredited investor verification (Section 3.3)
4. Add contract deployment tracking table (Section 5.3)
5. Add SPV legal entity table (Section 5.4)
6. Event indexing infrastructure (Section 12.3)

### P2 -- Must fix before Phase 3:
1. RMUSD bootstrapping prerequisites (Section 7.2)
2. EIP-712 reserve proofs (Section 12.1)
3. Merkle proof document verification (Section 12.2)
4. Circuit breakers (Section 12.4)
5. Multi-sig timelock (Section 12.5)

### P3 -- Must fix before mainnet launch:
1. Contract upgradeability finalized (Section 4.5)
2. Bug bounty program (Section 12.6)
3. Transfer agent decision (Section 8.3)
4. Full audit of all P0-P2 changes
