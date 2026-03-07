# GENIUS Act, Stablecoins & RMINT: Compliance Research & Implementation Path

**Version:** 1.0  
**Date:** February 21, 2026  
**Purpose:** Deep research comparing Alchemy's stablecoin/deposit-token guidance with RMINT's architecture. Clarifies what RMOT, RMDT, and RMUSD can and cannot do under the GENIUS Act, and how to implement yield (revenue distribution, RMDT interest) compliantly.

---

## Executive Summary

| Token | RMINT Name | Regulatory Classification | Can Pay Yield? | How Yield Works |
|-------|------------|---------------------------|----------------|-----------------|
| **RMOT** | Restaurant Ownership Token (ROT) | Security (equity) | ✅ Yes | Dividends via RevenueDistributor (USDC) |
| **RMDT** | Restaurant Debt Token (RDT) | Security (debt) | ✅ Yes | Coupon/interest via InterestDistributor (USDC) |
| **RMUSD** | Stablecoin | Payment stablecoin or RWA-backed | ❌ No (if payment stablecoin) | N/A — yield comes from RMOT/RMDT, not RMUSD |

**Critical GENIUS Act rule:** Payment stablecoins **cannot pay interest** to holders. Deposit tokens (bank-issued) **can** pay interest — but only banks can issue them. RMINT is not a bank.

**RMINT's yield strategy:** Deliver yield through **RMOT dividends** and **RMDT interest** (both paid in USDC). RMUSD is a **utility token for leverage** — not a yield-bearing instrument.

---

## 1. GENIUS Act: What Payment Stablecoins Can and Cannot Do

### 1.1 Key Restrictions (from [Alchemy: How to Build a Stablecoin](https://www.alchemy.com/blog/how-to-build-a-stablecoin))

| Requirement | Description |
|-------------|-------------|
| **Regulatory controls** | Freeze, seize, clawback — contract cannot be fully immutable |
| **Reserve requirements** | 100% reserve backing (USD, short-term Treasuries, approved assets) |
| **Interest prohibition** | Payment stablecoins are for payment/settlement only — **cannot pay yield to holders** |
| **Disclosures/licensing** | >$50B reserves → annual audits, monthly attestations |

### 1.2 Payment Stablecoin vs Deposit Token (from [Alchemy: Deposit Tokens for Banks](https://www.alchemy.com/blog/deposit-tokens-for-banks-a-practical-playbook))

| Feature | Payment Stablecoin | Deposit Token (Bank-Issued) |
|---------|-------------------|----------------------------|
| **Issuer** | Non-bank (Circle, Tether, etc.) | Regulated bank only |
| **Interest to holders** | ❌ Prohibited | ✅ Allowed |
| **FDIC insurance** | ❌ No | ✅ Yes |
| **Reserve backing** | 100% USD/T-Bills | Bank deposits (existing authority) |
| **GENIUS Act** | Explicitly regulated | **Excluded** from stablecoin regulation |
| **Examples** | USDC, USDT, PYUSD | JPMD (JPMorgan), Citi Token Services |

**Implication for RMINT:** RMINT is not a bank. RMINT cannot issue deposit tokens. Any RMUSD-like instrument RMINT issues is subject to payment stablecoin rules if it functions as a payment/settlement token — meaning **no interest to RMUSD holders**.

---

## 2. RMINT Token Architecture vs GENIUS Act

### 2.1 RMOT (Restaurant Ownership Token) — Equity Security

| Aspect | RMINT Design | GENIUS Act / SEC | Status |
|--------|--------------|------------------|--------|
| **Classification** | ERC-3643 security token | Securities (Howey) | ✅ Aligned |
| **Yield** | Dividends (USDC) from restaurant revenue | Profit distribution = equity return | ✅ Compliant |
| **Mechanism** | RevenueDistributor.createEpoch() → claim() | Not a stablecoin | ✅ No conflict |
| **Reg D 506(c)** | Accredited investors only | Required for equity | ✅ In LAUNCH_PLAN |

**Yield path:** Restaurant revenue → Admin deposits USDC → RevenueDistributor → RMOT holders claim pro-rata. This is **dividend distribution**, not stablecoin interest.

### 2.2 RMDT (Restaurant Debt Token) — Debt Security

| Aspect | RMINT Design | GENIUS Act / SEC | Status |
|--------|--------------|------------------|--------|
| **Classification** | ERC-3643 debt token | Securities (debt instrument) | ✅ Aligned |
| **Yield** | Coupon/interest (USDC) via InterestDistributor | Interest = debt return | ✅ Compliant |
| **Mechanism** | Priority waterfall: debt service first | Not a stablecoin | ✅ No conflict |
| **Reg D 506(c)** | Accredited investors | Required for debt | ✅ In LAUNCH_PLAN |

**Yield path:** Restaurant revenue → Debt service (1st priority) → InterestDistributor → RMDT holders receive scheduled USDC. This is **debt interest**, not stablecoin interest.

**Note:** InterestDistributor is referenced in the whitepaper but not yet implemented in contracts. RevenueDistributor exists for RMOT dividends.

### 2.3 RMUSD — Stablecoin (RWA-Backed)

| Aspect | RMINT Design | GENIUS Act | Status |
|--------|--------------|------------|--------|
| **Backing** | RMOT (RWA) + USDC buffer + T-Bills | Payment stablecoins: USD/T-Bills | ⚠️ RMOT = security token |
| **Yield to holders** | None in current spec | Payment stablecoins: prohibited | ✅ Compliant (no yield) |
| **Stability fee** | 2–5% charged to borrowers | Fee to protocol ≠ interest to holders | ✅ Allowed |
| **Classification risk** | Backed by security tokens → may be security | LAUNCH_PLAN flags this | ⚠️ Legal opinion needed |

**RMUSD role:** Leverage utility — ROT holders lock RMOT, mint RMUSD, deploy capital. RMUSD is **not** designed to pay yield. Yield comes from holding RMOT or RMDT.

---

## 3. Alchemy Blog Alignment: Technical Implementation

### 3.1 From "How to Build a Stablecoin" — RMUSD Contract Checklist

| Alchemy Requirement | RMINT Status | Action |
|---------------------|--------------|--------|
| **Blacklist/freeze** | RMOT has freeze, forceTransfer | Add to RMUSD: blacklist, freeze |
| **Pause** | RMOT has pause() | RMUSD: ERC20Pausable |
| **Clawback** | RMOT has forceTransfer | RMUSD: add clawback (court order) |
| **Role separation** | MINTER, BURNER, PAUSER, BLACKLISTER | RMUSD: implement |
| **6 decimals** | USDC convention | RMUSD: use 6 |
| **UUPS upgradeable** | LAUNCH_PLAN specifies | RMUSD: UUPS + Timelock |
| **Reserve attestations** | EIP-712 ReserveProof (Phase 2) | Add for RMUSD |

### 3.2 From "Deposit Tokens for Banks" — Not Applicable to RMINT

Deposit tokens require:
- Bank charter or banking authority
- FDIC coverage
- Existing deposit infrastructure

**RMINT path:** Do not pursue deposit tokens. Focus on:
1. RMOT + RMDT = securities with yield (dividends, interest)
2. RMUSD = payment/utility stablecoin (no yield to holders)
3. Use USDC for settlement in Phases 1–2

---

## 4. Yield Delivery: Clear Separation of Concerns

```
┌─────────────────────────────────────────────────────────────────────────────┐
│  YIELD-BEARING INSTRUMENTS (Securities)                                      │
│  ─────────────────────────────────────────────────────────────────────────   │
│  RMOT (Equity)                    RMDT (Debt)                                │
│  ├── Dividends (USDC)             ├── Coupon/interest (USDC)                 │
│  ├── RevenueDistributor           ├── InterestDistributor (to build)          │
│  ├── Pro-rata from restaurant     ├── Scheduled from revenue waterfall       │
│  └── Reg D 506(c)                 └── Reg D 506(c)                           │
└─────────────────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────────────────┐
│  NON-YIELD INSTRUMENT (Payment/Utility)                                      │
│  ─────────────────────────────────────────────────────────────────────────   │
│  RMUSD (Stablecoin)                                                          │
│  ├── No interest to holders (GENIUS Act compliant)                           │
│  ├── Stability fee (2–5%) charged to borrowers → protocol treasury           │
│  ├── Utility: leverage, operations, DeFi                                     │
│  └── Backed by RMOT + USDC buffer                                            │
└─────────────────────────────────────────────────────────────────────────────┘
```

---

## 5. Implementation Roadmap: GENIUS Act Compliant

### Phase 1–2 (Current): USDC Settlement

| Component | Status | Yield |
|-----------|--------|-------|
| RMOT | ✅ Implemented | RevenueDistributor (USDC dividends) |
| RMDT | ❌ Not implemented | InterestDistributor (to build) |
| RMUSD | ❌ Deferred | N/A |
| Settlement | USDC | — |

### Phase 3: RMUSD + Full Yield Stack

| Component | Implementation | GENIUS Compliance |
|-----------|----------------|-------------------|
| **RMUSD.sol** | ERC-20, blacklist, pause, clawback, 6 decimals, UUPS | Payment stablecoin rules |
| **RMUSD yield** | None to holders | ✅ Compliant |
| **Stability fee** | 2–5% to protocol | ✅ Allowed (not holder yield) |
| **InterestDistributor** | New contract for RMDT coupon payments | Securities (debt) |
| **RevenueDistributor** | Already exists for RMOT | Securities (equity) |

### Phase 3: RMUSD Contract Spec (Alchemy-Aligned)

```solidity
// From Alchemy blog + RMINT needs
contract RMUSD is
    ERC20Upgradeable,
    ERC20PausableUpgradeable,
    AccessControlUpgradeable,
    UUPSUpgradeable
{
    bytes32 public constant MINTER_ROLE = ...;
    bytes32 public constant BURNER_ROLE = ...;
    bytes32 public constant PAUSER_ROLE = ...;
    bytes32 public constant BLACKLISTER_ROLE = ...;
    bytes32 public constant CLAWBACK_ROLE = ...;
    bytes32 public constant UPGRADER_ROLE = ...;

    mapping(address => bool) private _blacklisted;

    function decimals() public pure override returns (uint8) { return 6; }

    // No interest-bearing logic — GENIUS Act compliant
}
```

---

## 6. What RMINT Can and Cannot Do — Summary Table

| Action | Allowed? | Notes |
|--------|----------|-------|
| Pay dividends to RMOT holders (USDC) | ✅ | Equity distribution |
| Pay interest to RMDT holders (USDC) | ✅ | Debt coupon |
| Pay interest to RMUSD holders | ❌ | GENIUS Act prohibits |
| Charge stability fee to RMUSD borrowers | ✅ | Protocol revenue |
| Issue deposit tokens | ❌ | Banks only |
| Use RMOT as RMUSD collateral | ⚠️ | Legal opinion needed (security-backed) |
| Freeze/seize RMUSD | ✅ | Required by GENIUS |
| Use USDC for Phase 1–2 settlement | ✅ | No RMUSD until Phase 3 |

---

## 7. Recommendations

### 7.1 Immediate (Phase 1–2)

1. **Keep USDC** for all settlement. Do not launch RMUSD until prerequisites (LAUNCH_PLAN §4, §11) are met.
2. **RevenueDistributor** — already implemented. Use for RMOT dividends.
3. **InterestDistributor** — design and implement for RMDT when debt tokens launch. Same pattern as RevenueDistributor but with scheduled coupon payments from revenue waterfall.

### 7.2 Phase 3 (RMUSD Launch)

1. **RMUSD design:** No yield to holders. Stability fee to protocol only.
2. **Contract features:** Blacklist, freeze, clawback, pause, UUPS, 6 decimals — per Alchemy blog.
3. **Legal opinion:** Obtain before launch — RMUSD backed by security tokens (RMOT) may itself be a security.
4. **Reserve attestations:** EIP-712 signed proofs for transparency.

### 7.3 Deposit Token Path (If Ever)

RMINT cannot issue deposit tokens without a bank charter or partnership. Options:
- **Bank partnership:** Partner with a bank to offer a deposit-token product (e.g., branded yield-bearing token for RMINT users). Bank issues; RMINT integrates.
- **White-label:** Use Paxos, Coinbase Custom Stablecoins, or similar — but these are typically payment stablecoins (no yield).
- **Focus on RMOT/RMDT yield:** The core value is restaurant cash flows. Deliver yield through securities, not through a stablecoin.

---

## 9. InterestDistributor Design (for RMDT)

RMDT holders receive **scheduled coupon payments** (interest) in USDC. This is separate from RevenueDistributor (RMOT dividends).

### 9.1 Contract Pattern (Aligned with RevenueDistributor)

| Function | Access | Description |
|----------|--------|-------------|
| `createCouponPeriod(amount)` | DISTRIBUTOR_ROLE | Deposit USDC for a coupon period |
| `registerRDTBalances(periodId, holders[], balances[])` | DISTRIBUTOR_ROLE | Snapshot RMDT holder balances |
| `finalizePeriod(periodId)` | DISTRIBUTOR_ROLE | Lock period for claims |
| `claimCoupon(periodId)` | RMDT holder | Claim pro-rata USDC interest |
| `calculateCoupon(periodId, holder)` | view | Preview coupon amount |

### 9.2 Revenue Waterfall Integration

Per whitepaper §10.3, debt service is **1st priority**:

```
Restaurant Gross Revenue
  → 1st: Debt Service (RDT interest + principal)  ← InterestDistributor funded here
  → 2nd: Essential Operations
  → 3rd: Protocol Fees
  → 4th: Equity Distribution (RMOT dividends)       ← RevenueDistributor funded here
```

The backend/oracle must route the correct portion of revenue to InterestDistributor before RevenueDistributor.

### 9.3 Naming Convention

- **RMOT** = Restaurant Ownership Token (equity) — `RevenueDistributor`
- **RMDT** = Restaurant Debt Token (debt) — `InterestDistributor`

(Whitepaper uses ROT/RDT; LAUNCH_PLAN uses RMOT; both refer to the same tokens.)

---

## 10. Alchemy Blog → RMINT Implementation Checklist

### From "How to Build a Stablecoin"

| Alchemy Pattern | RMINT Implementation |
|-----------------|----------------------|
| Base: ERC20 + Pausable + AccessControl + UUPS | RMUSD.sol |
| MINTER_ROLE, BURNER_ROLE, PAUSER_ROLE, BLACKLISTER_ROLE, UPGRADER_ROLE | All roles in RMUSD |
| Blacklist in `_update()` | Override `_update`, check `_blacklisted[from]`, `_blacklisted[to]` |
| Clawback with reason | `clawback(from, to, amount, reason)` — CLAWBACK_ROLE |
| Whitelist mode (optional) | Consider for KYC-gated RMUSD transfers |
| 6 decimals | `decimals() returns 6` |
| Timelock on upgrades | 48–72 hour delay (LAUNCH_PLAN) |
| Timelock on mint (optional) | 24h delay for non-emergency mints |
| No timelock on blacklist | Immediate for court orders |

### From "Deposit Tokens for Banks"

| Bank Requirement | RMINT Equivalent |
|------------------|------------------|
| Permissioned mint/burn | MINTER_ROLE, BURNER_ROLE |
| Whitelist/transfer hooks | IdentityRegistry + ComplianceModule (for RMOT/RMDT) |
| 24/7 liquidity | USDC buffer 15–20% of TVL |
| Reconciliation | Index mint/transfer/burn events → DB |
| Custody (HSM/MPC/TEE) | Gnosis Safe for treasury; Alchemy Signer for users |

---

## 11. References

- [Alchemy: How to Build a Stablecoin in 2026](https://www.alchemy.com/blog/how-to-build-a-stablecoin)
- [Alchemy: Deposit Tokens for Banks — A Practical Playbook](https://www.alchemy.com/blog/deposit-tokens-for-banks-a-practical-playbook)
- [GENIUS Act — Payment Stablecoin Interest Restrictions](https://www.jdsupra.com/legalnews/operation-and-structure-of-the-genius-5606218/)
- [../LAUNCH_PLAN.md](../LAUNCH_PLAN.md) — §4 Stablecoin Strategy, §11 RMUSD
- [../RMINT_WHITE_PAPER_V5.md](../RMINT_WHITE_PAPER_V5.md) — §9 ROTs, §10 RDTs, §11 RMUSD, §12 Fee Structure
- [BLOCKCHAIN_DEVELOPMENT.md](BLOCKCHAIN_DEVELOPMENT.md) — RevenueDistributor, Phase 3 roadmap
