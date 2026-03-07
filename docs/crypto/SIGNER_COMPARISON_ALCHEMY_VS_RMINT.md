# Signer Comparison: RMINT vs Alchemy/Turnkey

**Version:** 1.0  
**Date:** February 21, 2026  
**Purpose:** Compare RMINT's current signing architecture with Alchemy Signer / Turnkey principles and recommend how users should sign transactions.

---

## Executive Summary

| Aspect | RMINT Current | Alchemy/Turnkey | Verdict |
|--------|---------------|-----------------|---------|
| **User transaction signing** | Alchemy Account Kit (AlchemyWebSigner) | Alchemy Signer (powered by Turnkey) | **Already aligned** — RMINT uses Alchemy Signer |
| **Treasury signing** | Gnosis Safe (multi-sig) | N/A (different use case) | **Correct choice** — Safe is for treasury, not user signing |
| **AI agent signing** | AlchemyServerSigner | Alchemy AI Agent infra | **Already aligned** |
| **MPC** | Not used (Safe ≠ MPC) | Turnkey uses TEEs, not MPC | **Clarification below** |

**Key finding:** RMINT is already using Alchemy Signer (Turnkey-powered) for user-facing transaction signing. Gnosis Safe is used for **treasury multi-sig**, not for individual user signing. These are complementary, not competing.

---

## 1. Clarification: Safe vs MPC

### Gnosis Safe is NOT MPC

| Term | What It Is | RMINT Usage |
|------|------------|-------------|
| **Gnosis Safe** | Multi-signature wallet — each signer holds their own private key. N-of-M signers must approve a transaction. | Restaurant treasury (Admin + Chef + AI agent) |
| **MPC** | Multi-Party Computation — a single key is split into shares. No party ever has the full key. Signing requires threshold collaboration without reconstructing the key. | Not used in RMINT |

Safe uses **multiple EOA signers** (each with their own key). MPC uses **key shares** — a different cryptographic primitive.

### RMINT's Two Distinct Signing Contexts

```
┌─────────────────────────────────────────────────────────────────────────────┐
│  CONTEXT 1: User Transaction Signing (Investors, Chefs)                     │
│  ─────────────────────────────────────────────────────────────────────────  │
│  Who signs: Individual users (investors buying tokens, chefs claiming vest)   │
│  How: Alchemy Account Kit → AlchemyWebSigner (Alchemy Signer / Turnkey)     │
│  Auth: Email, social login, passkeys                                         │
│  UX: Gasless, no seed phrase, familiar login                                │
└─────────────────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────────────────┐
│  CONTEXT 2: Treasury / Admin Signing (Restaurant SPV)                        │
│  ─────────────────────────────────────────────────────────────────────────  │
│  Who signs: Admin + Chef + AI agent (2-of-3)                                │
│  How: Gnosis Safe multi-sig                                                  │
│  Purpose: Allocate tokens, execute treasury operations                       │
│  UX: Propose → Approve (2 signers) → Execute                                │
└─────────────────────────────────────────────────────────────────────────────┘
```

---

## 2. Alchemy Signer (Turnkey) — What RMINT Already Uses

Per [Alchemy Signer docs](https://www.alchemy.com/docs/wallets/signer/what-is-a-signer#alchemy-signer):

- **Alchemy Signer** is a non-custodial signer where private keys are generated inside **Turnkey secure enclaves**
- Only the end user can access their keys — not Alchemy, not your app
- Auth: email magic-link, OTP, social (Google, GitHub, etc.), passkeys
- Key export allowed (user can exit at any time)

### Turnkey Security Model ([docs.turnkey.com](https://docs.turnkey.com/security/our-approach))

| Principle | How It Applies to RMINT |
|-----------|-------------------------|
| **Secure Enclaves (TEEs)** | Keys generated and used inside attestable enclaves. RMINT users benefit via Alchemy Signer. |
| **No single engineer access** | Turnkey's quorum ensures no single party can reconstruct secrets. |
| **Verifiable** | Remote attestation proves what code runs in enclaves. |
| **Assume compromised** | Untrusted space (edge, DB) cannot modify signing logic. |

### Turnkey Whitepaper Principles ([whitepaper.turnkey.com](https://whitepaper.turnkey.com/principles))

| Principle | Relevance to RMINT |
|-----------|--------------------|
| Meet users where they are | Email, social, passkeys — no seed phrases. Matches RMINT's target (accredited investors, chefs). |
| Sub-100ms signing | Fast UX for token purchases, vesting claims. |
| Non-custodial | User controls keys; RMINT does not. |
| Key export | User can export and self-custody if desired. |

---

## 3. RMINT's Current Implementation

### User Signing Flow (Investors, Chefs)

```
User logs in (email / Google / passkey)
    → Alchemy Account Kit creates/resolves smart account
    → AlchemyWebSigner (Alchemy Signer) signs user operations
    → Keys in Turnkey secure enclaves
    → Gasless tx via ERC-4337
```

**Files:**
- `src/config.ts` — Alchemy Account Kit config (Sepolia/Base Sepolia)
- `src/features/smart-accounts/components/AlchemySigningDevice.tsx` — MFA, signer management
- `src/features/smart-accounts/components/SignerManagement.tsx` — Signer ops

### Treasury Signing Flow (Restaurant SPV)

```
Admin proposes allocation (TokenSale, ChefVesting, AI, PerfPool)
    → Safe Transaction Service stores proposal
    → 2-of-3 signers approve (Admin, Chef, AI agent)
    → Any signer executes
    → Tokens allocated
```

**Docs:** [../LAUNCH_PLAN.md](../LAUNCH_PLAN.md) Section 12 (Gnosis Safe Treasury Integration)

---

## 4. Signer Type Comparison (Alchemy Docs)

| Signer Type | Custody | Auth | Use Case | RMINT |
|-------------|---------|------|----------|-------|
| **Alchemy Signer** | Non-custodial (Turnkey) | Email, social, passkeys | Consumer apps, smart accounts | ✅ User signing |
| **LocalAccountSigner** | Self-custodial | Mnemonic/private key | Dev, testing | Test scripts only |
| **WalletClientSigner** | Self-custodial | MetaMask, etc. | EOA extensions | Optional (external wallet link) |
| **MPC (Privy, etc.)** | Non-custodial | Various | Key shares, threshold | Not used |
| **Gnosis Safe** | Multi-sig | N-of-M EOA signers | Treasury, DAO | ✅ Treasury |

---

## 5. Recommendation: How Users Should Sign in RMINT

### For Investors (Token Purchase, Dividend Claims)

| Requirement | Recommendation | Status |
|-------------|----------------|--------|
| No seed phrase | Alchemy Signer (email/social/passkey) | ✅ Implemented |
| KYC before purchase | IdentityRegistry + TokenSale checks | ✅ In contracts |
| Gasless UX | ERC-4337 + Alchemy gas sponsorship | ✅ Account Kit |
| MFA for high-value | Alchemy `useMFA()` TOTP | ✅ AlchemySigningDevice |
| Key export | Alchemy Signer supports export | ✅ Available |

**Verdict:** Keep Alchemy Signer for investors. It aligns with Turnkey principles and meets RWA UX needs.

### For Chefs (Vesting Claims, Operational Actions)

| Requirement | Recommendation | Status |
|-------------|----------------|--------|
| Same as investors | Alchemy Signer | ✅ Implemented |
| Chef also Safe signer | Chef holds both: (1) personal Alchemy account, (2) one of 3 Safe signers | ✅ Per LAUNCH_PLAN |

**Verdict:** Chefs use Alchemy for personal actions; their EOA/wallet is also a Safe signer for treasury.

### For Treasury (Restaurant Allocation)

| Requirement | Recommendation | Status |
|-------------|----------------|--------|
| Multi-party control | Gnosis Safe 2-of-3 | ✅ Planned |
| No single point of failure | Admin + Chef + AI agent | ✅ Planned |
| Audit trail | Safe Transaction Service | ✅ Planned |

**Verdict:** Safe is the right choice for treasury. Do not replace with Alchemy Signer — different use case.

---

## 6. Alchemy vs Alternatives (If Considering a Switch)

| Provider | Custody | Auth | RWA Fit | Migration Effort |
|----------|---------|------|---------|------------------|
| **Alchemy Signer** | Non-custodial (Turnkey) | Email, social, passkeys | High | N/A (current) |
| **Privy** | Non-custodial (MPC) | Email, social, passkeys | High | Medium (SECURITY_ARCHITECTURE lists as swap option) |
| **Dynamic** | Various | Wallet + social | Medium | Medium |
| **Magic** | Non-custodial | Email magic link | Medium | Medium |
| **Turnkey (direct)** | Non-custodial | Same as Alchemy | High | High (Alchemy wraps Turnkey) |
| **MetaMask (EOA)** | Self-custodial | Seed phrase | Low for RWA | Low (but worse UX) |

**Recommendation:** Stay with Alchemy Signer. It is Turnkey-powered, aligns with your docs, and SECURITY_ARCHITECTURE already abstracts provider swap to 3 files if needed later.

---

## 7. Design Checklist: User Transaction Signing

Use this when designing new user-signed flows (e.g., token purchase, vesting claim, RMUSD mint):

| Check | Description |
|-------|-------------|
| ✅ | User authenticates via Alchemy (email/social/passkey) |
| ✅ | Transaction constructed for smart account (ERC-4337) |
| ✅ | AlchemyWebSigner signs (no user seed phrase) |
| ✅ | Gas sponsored where appropriate (Alchemy gas policies) |
| ✅ | Human-in-the-loop for value transfers (per AI_AGENT_ARCHITECTURE) |
| ✅ | KYC/IdentityRegistry checked before token operations |
| ⚠️ | Consider MFA for large purchases (already in AlchemySigningDevice) |

---

## 8. Summary Table

| Question | Answer |
|----------|--------|
| **Does RMINT use Alchemy Signer?** | Yes — via Alchemy Account Kit (AlchemyWebSigner). |
| **Is Alchemy Signer = Turnkey?** | Yes — Alchemy Signer is powered by Turnkey secure enclaves. |
| **Is Safe = MPC?** | No — Safe is multi-sig (multiple keys). MPC is key shares. |
| **Should we switch signers?** | No — current setup aligns with Alchemy/Turnkey best practices. |
| **How should users sign?** | Alchemy Signer (email/social/passkey) for all user transactions. |
| **How should treasury sign?** | Gnosis Safe 2-of-3 for allocation and admin operations. |

---

## References

- [Alchemy: Choosing a Signer](https://www.alchemy.com/docs/wallets/signer/what-is-a-signer#alchemy-signer)
- [Turnkey: Our Approach](https://docs.turnkey.com/security/our-approach)
- [Turnkey Whitepaper Principles](https://whitepaper.turnkey.com/principles)
- [../LAUNCH_PLAN.md](../LAUNCH_PLAN.md) — Section 12 (Gnosis Safe)
- [../RMINT_WHITE_PAPER_V5.md](../RMINT_WHITE_PAPER_V5.md) — Section 5.4 (Alchemy Account Kit, RAAs)
- [../SECURITY_ARCHITECTURE.md](../SECURITY_ARCHITECTURE.md) — Provider abstraction
