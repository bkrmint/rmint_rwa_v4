# RMUSD Expansion Leverage Mechanism

**Version:** 1.0  
**Date:** February 21, 2026  
**Purpose:** Design the primary RMUSD utility — **investment in future RMINT restaurant expansion** — as a mechanism that trumps generic DeFi (staking, lending, DEX liquidity). Leverage = RMOT owners fund growth.

---

## 1. Core Vision

**Leverage is not "unlock capital to park elsewhere."** Leverage is **RMOT owners investing in the future expansion of RMINT restaurants.**

```
RMOT Holder (existing restaurant investor)
    │
    ├── Locks RMOT in CollateralVault
    │
    └── Mints RMUSD
            │
            ▼
    ┌───────────────────────────────────────────────────────────────┐
    │  PRIMARY USE: Expansion Investment                             │
    │  RMUSD flows into funding NEW restaurant tokenizations         │
    │  (new locations, renovations, second sites)                     │
    └───────────────────────────────────────────────────────────────┘
            │
            ▼
    New Restaurant Tokenized → New RMOT Supply → Ecosystem Grows
            │
            ▼
    Original RMOT Holder Benefits: Portfolio diversification,
    allocation in new offerings, ecosystem appreciation
```

**Why this trumps staking, lending, DEX:**
- **Staking:** Passive APY — commoditized, no alignment with underlying asset
- **Lending:** Borrowers use your capital for unknown purposes
- **DEX LP:** Earn fees from random traders; no growth participation
- **RMINT Expansion:** Your RMUSD directly funds new restaurants you can invest in. You participate in **growth equity**, not passive yield.

---

## 2. The Expansion Fund Mechanism

### 2.1 Contract: ExpansionFund.sol

| Function | Access | Description |
|----------|--------|-------------|
| `commitRMUSD(amount, projectId?)` | RMOT holder / KYC | Lock RMUSD for expansion funding |
| `allocateToProject(projectId, amount)` | EXPANSION_ADMIN | Send committed RMUSD to approved expansion project |
| `claimAllocation(projectId)` | Committer | Receive RMOT allocation when project tokenizes |
| `withdrawUncommitted(amount)` | Committer | Withdraw RMUSD if project cancelled or oversubscribed |
| `getCommittedBalance(projectId, user)` | view | User's committed amount per project |
| `getTotalCommitted(projectId)` | view | Total RMUSD committed to project |

**Flow:**
1. Admin creates expansion project (e.g., "Bistro Nouveau — Second Location")
2. RMOT holders mint RMUSD, commit to project via `commitRMUSD()`
3. When project reaches funding target, admin calls `allocateToProject()` — RMUSD flows to new SPV for build-out
4. New restaurant tokenizes; TokenSale opens
5. Committers get **priority allocation** in new RMOT sale (or guaranteed allocation at sale price)

### 2.2 What Committers Receive (Not "Interest" — Growth Participation)

| Benefit | Description | GENIUS Act |
|---------|-------------|------------|
| **Priority allocation** | First right to buy RMOT in new restaurant's TokenSale | Investment allocation, not interest |
| **Allocation discount** | e.g., 5–10% discount on token sale price for committers | Purchase discount, not yield |
| **Revenue share from new restaurant** | Small % of new restaurant's revenue to committers (optional) | Could be structured as profit participation |
| **Governance weight** | Voting on which expansion projects get funded | Protocol governance |

**Critical:** None of these are "interest on RMUSD." They are **participation in growth** — allocation rights, discounts, profit share. Legally distinct from stablecoin interest.

### 2.3 Expansion Project Lifecycle

```
1. PROPOSE
   Admin/DAO proposes expansion: "Restaurant X — Second Location"
   - Target: $500K RMUSD
   - Use: Build-out, equipment, working capital
   - Timeline: 6 months to open

2. COMMIT
   RMOT holders mint RMUSD, commit to project
   - Committed RMUSD is locked in ExpansionFund
   - Committers receive "allocation rights" (NFT or on-chain record)

3. FUND
   When target reached, admin allocates RMUSD to new SPV
   - RMUSD used for construction, FF&E, pre-opening
   - New restaurant entity created

4. TOKENIZE
   New restaurant deploys RMOT via TokenFactory
   - TokenSale opens
   - Committers exercise priority allocation (buy RMOT at discount or guaranteed allocation)

5. OPERATE
   New restaurant opens, generates revenue
   - Optional: Committers receive small revenue share for first N years
   - RMOT appreciates with performance
```

---

## 3. Why This Mechanism Trumps Generic DeFi

| Dimension | Generic DeFi (Staking, Lending, DEX) | RMINT Expansion Fund |
|-----------|--------------------------------------|------------------------|
| **Purpose** | Earn passive yield | Invest in growth you help fund |
| **Alignment** | Capital → unknown use | Capital → new RMINT restaurants |
| **Return type** | APY (interest-like) | Allocation + discount + optional revenue share |
| **Risk** | Protocol risk, smart contract risk | Restaurant performance risk — same as RMOT |
| **Differentiation** | Commoditized | Unique — only RMINT has restaurant expansion pipeline |
| **Flywheel** | None | RMUSD → expansion → new RMOT → more RMUSD demand |
| **Regulatory** | Staking/lending may face scrutiny | Growth participation = investment, not interest |

**Value proposition to RMOT holder:**
> "Instead of parking your RMUSD in Aave for 3% APY, commit it to fund the next RMINT restaurant. You get priority allocation in the new token sale — effectively buying RMOT at a discount before the public. Your capital builds the ecosystem you're invested in."

---

## 4. Integration with TokenSale

### 4.1 TokenSale Accepts RMUSD for New Offerings

| Current | Expansion-Enhanced |
|---------|-------------------|
| TokenSale accepts USDC only | TokenSale accepts **RMUSD or USDC** |
| New investors bring external capital | RMOT holders can mint RMUSD → buy new RMOT (recycling) |

**Effect:** RMUSD has immediate, high-value utility — **pay for new RMOT offerings**. No need to exit to USDC. Closed loop.

### 4.2 Priority Allocation for Committers

When TokenSale opens for a new restaurant:
- Addresses that committed RMUSD to that project get **first allocation window** (e.g., 48 hours before general sale)
- Or: Guaranteed allocation up to X% of their commitment
- Or: Discount (e.g., 10% off token sale price)

**Contract change:** TokenSale or a wrapper checks `ExpansionFund.getCommittedBalance(projectId, buyer)` and grants priority/discount.

---

## 5. Full RMUSD Utility Hierarchy

**Primary (trumps all):**
1. **Expansion investment** — Commit RMUSD to fund new restaurant tokenizations; receive allocation rights

**Secondary (ecosystem operations):**
2. **TokenSale payment** — Buy RMOT in new offerings with RMUSD
3. **RAA settlement** — RAAs receive rewards/penalties in RMUSD
4. **Vendor/payroll** — Restaurant operations in RMUSD (closed-loop)

**Tertiary (peg defense, optional):**
5. **Arbitrage** — Redeem below-peg RMUSD at $1
6. **DEX liquidity** — RMUSD/USDC pool for price discovery (not primary yield source)
7. **External lending** — If listed on Aave, etc. — passive, not promoted

**Messaging:** "RMUSD's primary use is to fund RMINT's expansion. Everything else is secondary."

---

## 6. Contract Architecture

```
                    ┌─────────────────────┐
                    │  CollateralVault    │
                    │  Lock RMOT → Mint   │
                    │  RMUSD              │
                    └──────────┬──────────┘
                               │
                    ┌──────────▼──────────┐
                    │  ExpansionFund      │  ◄── PRIMARY DESTINATION
                    │  commitRMUSD()      │
                    │  allocateToProject()│
                    │  claimAllocation()  │
                    └──────────┬──────────┘
                               │
                    ┌──────────▼──────────┐
                    │  New Restaurant SPV │
                    │  Build-out, FF&E    │
                    │  Pre-opening        │
                    └──────────┬──────────┘
                               │
                    ┌──────────▼──────────┐
                    │  TokenFactory       │
                    │  New RMOT deployed  │
                    │  TokenSale opens    │
                    └──────────┬──────────┘
                               │
                    ┌──────────▼──────────┐
                    │  Committers         │
                    │  Priority allocation│
                    │  Buy new RMOT       │
                    └────────────────────┘
```

---

## 7. Implementation Phases

### Phase 3a (RMUSD Launch)
- CollateralVault, RMUSD, LiquidationEngine
- TokenSale: accept USDC only (existing)

### Phase 3b (Expansion Fund)
- ExpansionFund.sol
- TokenSale: accept RMUSD for new offerings
- Admin UI: create expansion projects, track commitments

### Phase 3c (Priority Allocation)
- TokenSale: priority window or discount for committers
- ExpansionFund: `claimAllocation()` — convert commitment to RMOT purchase right

### Phase 4 (Revenue Share Optional)
- Committers receive small % of new restaurant revenue for N years
- Structured as profit participation (not interest)

---

## 8. Summary: The RMUSD Flywheel

```
RMOT Holder
    │
    ├── Earns dividends (RevenueDistributor)
    ├── Has illiquid RMOT
    │
    └── Mints RMUSD (leverage)
            │
            ▼
    Commits RMUSD to Expansion Fund
            │
            ▼
    New restaurant funded → Tokenizes
            │
            ▼
    Committer gets priority allocation → Buys new RMOT
            │
            ▼
    Portfolio: RMOT (Restaurant A) + RMOT (Restaurant B)
    Ecosystem grows → More restaurants → More value
            │
            ▼
    More RMOT holders → More RMUSD minted → More expansion
```

**One-line pitch:** *"RMUSD isn't for staking or lending — it's for building the next RMINT restaurant."*
