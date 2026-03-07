# RMINT Blockchain Development Guide

**Version:** 2.0
**Date:** February 18, 2026
**Status:** Phase 2 -- Token Lifecycle Contracts

---

## Table of Contents

1. [Overview](#1-overview)
2. [Contract Architecture](#2-contract-architecture)
3. [Contract API Reference](#3-contract-api-reference)
4. [Roles and Access Control](#4-roles-and-access-control)
5. [Testing](#5-testing)
6. [3-Tier Deployment Infrastructure](#6-3-tier-deployment-infrastructure)
7. [Frontend Integration](#7-frontend-integration)
8. [Security Model](#8-security-model)
9. [Phase 2 Contracts (Implemented)](#9-phase-2-contracts)
10. [Anvil Integration Testing](#10-anvil-integration-testing)
11. [Phase 3 Roadmap](#11-phase-3-roadmap)

---

## 1. Overview

The RMINT blockchain layer lives in the `contracts/` directory and uses **Foundry** (Solidity 0.8.24) with **OpenZeppelin Contracts v5**. The target chain is **Base L2** (Base Sepolia for testnet, Base Mainnet for production).

Each restaurant tokenization deploys a suite of 3 linked contracts via a factory:

```
TokenFactory.deployRestaurantToken()
  ├── IdentityRegistry   (KYC whitelist)
  ├── ComplianceModule   (transfer rules)
  └── RMOTToken          (ERC-3643 equity token)
```

### Directory Structure

```
contracts/
├── foundry.toml              # Foundry config (solc 0.8.24, optimizer, remappings)
├── Makefile                  # Dev commands: anvil, deploy-local, test, etc.
├── lib/
│   ├── forge-std/            # Foundry testing library
│   └── openzeppelin-contracts/  # OpenZeppelin v5
├── src/
│   ├── interfaces/
│   │   ├── IIdentityRegistry.sol  # Custom errors + NatSpec
│   │   └── IComplianceModule.sol  # Custom errors + NatSpec
│   ├── mocks/
│   │   └── MockUSDC.sol           # Mintable 6-decimal ERC-20 for testing
│   ├── IdentityRegistry.sol       # On-chain KYC whitelist (storage-packed)
│   ├── ComplianceModule.sol       # Transfer restriction engine
│   ├── RMOTToken.sol              # ERC-3643 restaurant equity token
│   ├── TokenFactory.sol           # Deploys per-restaurant contract suites
│   ├── TokenSale.sol              # USDC->RMOT purchase with KYC + limits
│   ├── ChefVesting.sol            # Cliff + linear vesting with revoke
│   └── RevenueDistributor.sol     # Epoch-based pro-rata USDC dividends
├── test/
│   ├── IdentityRegistry.t.sol    # 12 tests
│   ├── RMOTToken.t.sol            # 27 tests
│   ├── TokenFactory.t.sol         # 6 tests
│   ├── TokenSale.t.sol            # 17 tests
│   ├── ChefVesting.t.sol          # 14 tests
│   └── RevenueDistributor.t.sol   # 11 tests
└── script/
    ├── Deploy.s.sol               # Production deploy (TokenFactory only)
    ├── DeployLocal.s.sol          # Phase 1 local deploy (factory + seed data)
    ├── DeployLocalFull.s.sol      # Full Phase 1+2 deploy (all contracts + seed)
    └── test-full-lifecycle.sh     # cast-based end-to-end Anvil integration test
```

### Dependencies

- **Foundry** v1.5.1+ (`forge`, `anvil`, `cast`)
- **OpenZeppelin Contracts** v5 (AccessControlEnumerable, ERC20Pausable, ERC20Burnable, ReentrancyGuard)
- **Solidity** 0.8.24

---

## 2. Contract Architecture

### How Contracts Link Together

```
                    ┌─────────────────────┐
                    │   TokenFactory.sol   │
                    │   (one per platform) │
                    └──────────┬──────────┘
                               │ deploys per restaurant
              ┌────────────────┼────────────────┐
              ▼                ▼                 ▼
    ┌─────────────────┐ ┌──────────────┐ ┌──────────────────┐
    │  RMOTToken.sol  │ │IdentityReg.  │ │ComplianceModule  │
    │  (ERC-3643)     │◄┤  .sol        │ │  .sol            │
    │  Per restaurant │ │ KYC registry │ │ Transfer rules   │
    └─────────────────┘ └──────────────┘ └──────────────────┘
```

### IdentityRegistry.sol

On-chain KYC whitelist. The backend calls `registerIdentity()` after a KYC provider approves a user. The RMOTToken queries `isVerified()` before every transfer.

- One per restaurant (each restaurant has its own whitelist)
- Stores: verified status, ISO country code (uint16), KYC document hash, registration timestamp
- Controlled by `REGISTRAR_ROLE` (backend service wallet)

### ComplianceModule.sol

Enforces SEC Reg D transfer restrictions. Called by RMOTToken during `_update()` to check whether a transfer is allowed.

- Per-address 12-month lockup enforcement (Reg D 506c)
- Jurisdiction blacklisting (ISO country codes)
- Max holder count per jurisdiction
- Daily transfer volume circuit breaker
- Controlled by `COMPLIANCE_ROLE`

### RMOTToken.sol

ERC-3643 compliant restaurant equity token. Each restaurant gets its own token (e.g., "RMOT-BN" for Bistro Nouveau). Inherits ERC20 + ERC20Pausable + ERC20Burnable + AccessControlEnumerable + ReentrancyGuard.

- Immutable `spvEntity` address linking to the SPV LLC
- IPFS hashes for PPM and Operating Agreement
- Per-account freeze capability (AML)
- Emergency pause (halts all transfers)
- `forceTransfer()` for legal recovery (bypasses compliance)
- `MINTER_ROLE` can be renounced after initial mint (supply becomes fixed)

### TokenFactory.sol

Platform-level factory that deploys the full 3-contract suite atomically per restaurant. Records all deployments on-chain.

- `deployRestaurantToken()` creates IdentityRegistry + ComplianceModule + RMOTToken linked together
- Stores deployment records indexed by `bytes32 restaurantId`
- Only callable by `DEPLOYER_ROLE`

---

## 3. Contract API Reference

### IdentityRegistry

| Function | Access | Description |
|---|---|---|
| `registerIdentity(wallet, countryCode, kycHash)` | REGISTRAR_ROLE | Register a verified identity |
| `removeIdentity(wallet)` | REGISTRAR_ROLE | Remove an identity |
| `updateIdentity(wallet, countryCode, kycHash)` | REGISTRAR_ROLE | Update identity details |
| `isVerified(wallet)` | view | Check if wallet is KYC-verified |
| `getIdentity(wallet)` | view | Get full identity struct |
| `getCountryCode(wallet)` | view | Get ISO country code |
| `verifiedCount()` | view | Total verified identities |

**Events:** `IdentityRegistered`, `IdentityRemoved`, `IdentityUpdated`

### ComplianceModule

| Function | Access | Description |
|---|---|---|
| `canTransfer(from, to, amount)` | view | Check if transfer passes all rules |
| `transferred(from, to, amount)` | onlyToken | Post-transfer state update (holder tracking) |
| `setLockup(account, expiry)` | COMPLIANCE_ROLE | Set Reg D lockup expiry timestamp |
| `getLockupExpiry(account)` | view | Get lockup expiry for account |
| `blacklistJurisdiction(countryCode)` | COMPLIANCE_ROLE | Block transfers to a jurisdiction |
| `whitelistJurisdiction(countryCode)` | COMPLIANCE_ROLE | Unblock a jurisdiction |
| `setMaxHoldersPerJurisdiction(code, max)` | COMPLIANCE_ROLE | Cap holders per country |
| `setMaxDailyTransfer(amount)` | COMPLIANCE_ROLE | Set daily volume circuit breaker |
| `setIdentityRegistry(addr)` | DEFAULT_ADMIN_ROLE | Update linked registry |
| `setToken(addr)` | one-time (no role) | Set token address (factory calls this) |

**Events:** `LockupSet`, `JurisdictionBlacklisted`, `JurisdictionWhitelisted`, `MaxHoldersPerJurisdictionSet`, `MaxDailyTransferSet`

### RMOTToken

| Function | Access | Description |
|---|---|---|
| `mint(to, amount)` | MINTER_ROLE | Mint tokens (typically to treasury) |
| `burn(amount)` | token holder | Burn own tokens (inherited ERC20Burnable) |
| `pause()` | REGULATOR_ROLE | Emergency halt all transfers |
| `unpause()` | REGULATOR_ROLE | Resume transfers |
| `freeze(account)` | COMPLIANCE_ROLE | Freeze a specific account |
| `unfreeze(account)` | COMPLIANCE_ROLE | Unfreeze account |
| `forceTransfer(from, to, amount)` | COMPLIANCE_ROLE | Legal recovery (bypasses compliance) |
| `setComplianceModule(addr)` | DEFAULT_ADMIN_ROLE | Swap compliance module |
| `setIdentityRegistry(addr)` | DEFAULT_ADMIN_ROLE | Swap identity registry |
| `setPpmHash(hash)` | DEFAULT_ADMIN_ROLE | Update PPM IPFS hash |
| `setOperatingAgreementHash(hash)` | DEFAULT_ADMIN_ROLE | Update OA IPFS hash |
| `name()`, `symbol()`, `decimals()` | view | Standard ERC-20 |
| `totalSupply()`, `balanceOf(addr)` | view | Standard ERC-20 |
| `spvEntity` | view (immutable) | SPV LLC address |
| `ppmHash`, `operatingAgreementHash` | view | Legal document IPFS hashes |
| `frozen(addr)` | view | Check if account is frozen |
| `paused()` | view | Check if globally paused |

**Events:** `AccountFrozen`, `AccountUnfrozen`, `ForceTransfer`, `TransferBlocked`, `ComplianceModuleUpdated`, `IdentityRegistryUpdated`, `LegalDocumentUpdated`

### TokenFactory

| Function | Access | Description |
|---|---|---|
| `deployRestaurantToken(id, name, symbol, spv, registrar, compliance, ppm, oa)` | DEPLOYER_ROLE | Deploy full suite |
| `getDeployment(restaurantId)` | view | Get deployment record |
| `deploymentCount()` | view | Number of deployed restaurants |
| `deployedRestaurants(index)` | view | Get restaurant ID by index |

**Events:** `RestaurantTokenized`

---

## 4. Roles and Access Control

All contracts use OpenZeppelin `AccessControlEnumerable`. Roles are `bytes32` constants.

| Role | Contract | Purpose | Typical Holder |
|---|---|---|---|
| `DEFAULT_ADMIN_ROLE` | All | Grant/revoke other roles, admin settings | Platform admin multisig |
| `DEPLOYER_ROLE` | TokenFactory | Deploy new restaurant tokens | Platform admin |
| `REGISTRAR_ROLE` | IdentityRegistry | Register/remove KYC identities | Backend service wallet |
| `MINTER_ROLE` | RMOTToken | Mint tokens (renounced after initial mint) | Admin (then renounced) |
| `COMPLIANCE_ROLE` | RMOTToken, ComplianceModule | Freeze accounts, set lockups, manage rules | Compliance officer |
| `REGULATOR_ROLE` | RMOTToken | Emergency pause/unpause | Regulator or admin |

### Role Lifecycle

1. **At deployment:** Admin gets all roles on the token
2. **After initial mint:** `MINTER_ROLE` is renounced (supply becomes immutable)
3. **In production:** Roles are distributed across separate wallets for security

---

## 5. Testing

> Full test catalog with IDs and requirement traceability: **[../testing/CONTRACT_TEST_SPEC.md](../testing/CONTRACT_TEST_SPEC.md)**

### Test Pyramid

| Layer | Tests | File(s) | What It Proves |
|---|---|---|---|
| **Unit** | 87 | `*.t.sol` (6 files) | Each function works correctly in isolation |
| **Fuzz** | 10 | `FuzzTests.t.sol` | Math holds for random inputs (256 runs each) |
| **Invariant** | 4 | `InvariantTests.t.sol` | Protocol-wide properties hold under random actions (256 runs, 128K calls each) |
| **Integration** | 23 | `script/test-full-lifecycle.sh` | Full lifecycle on live Anvil via `cast` |
| **Total** | **124** | | |

### Naming Convention (BTT Pattern)

All tests follow the Branching Tree Technique naming convention:

| Pattern | When to Use | Example |
|---|---|---|
| `test_RevertWhen_Condition` | Expected revert | `test_RevertWhen_SenderFrozen` |
| `test_WhenCondition` | Happy path | `test_WhenBothPartiesVerified` |
| `test_GivenState_WhenAction` | State-dependent | `test_GivenLockupExpired_WhenTransfer` |
| `testFuzz_Description` | Property-based fuzz | `testFuzz_PurchaseAnyValidAmount` |
| `invariant_Description` | Protocol invariant | `invariant_TotalSupplyMatchesBalances` |

Each contract's tests are organized into sub-contracts by domain (e.g., `RMOTToken_Transfer`, `RMOTToken_Freeze`, `TokenSale_Purchase`) for clarity and selective execution.

### Running Tests

```bash
cd contracts

# All tests (unit + fuzz + invariant)
make test-all

# By category
make test-fuzz          # Fuzz tests only (256 runs)
make test-invariant     # Invariant tests only

# Per contract
make test-rmot          # RMOTToken
make test-sale          # TokenSale
make test-vesting       # ChefVesting
make test-revenue       # RevenueDistributor
make test-registry      # IdentityRegistry
make test-factory       # TokenFactory

# Pattern-based
make test-reverts       # Only revert tests
forge test --match-test "GivenLockup"  # Keyword match

# Integration (requires Anvil running)
make anvil              # Terminal 1
make deploy-local-full  # Terminal 2
make test-lifecycle     # Terminal 2
```

### Unit Test Coverage

| Test File | Sub-contracts | Tests | What It Covers |
|---|---|---|---|
| `RMOTToken.t.sol` | 13 | 27 | Constructor, transfer, lockup, jurisdiction, freeze, pause, forceTransfer, mint, burn, roles, maxHolders, dailyLimit, legalDocs |
| `IdentityRegistry.t.sol` | 4 | 12 | Register, remove, update, views |
| `TokenFactory.t.sol` | 2 | 6 | Deploy, E2E flows |
| `TokenSale.t.sol` | 4 | 17 | Purchase, finalize, refund, views |
| `ChefVesting.t.sol` | 4 | 14 | CreateSchedule, claim, revoke, views |
| `RevenueDistributor.t.sol` | 5 | 11 | CreateEpoch, registerShares, claim, multiScenario, views |

### Fuzz Tests (`FuzzTests.t.sol`)

| Suite | Tests | Property Verified |
|---|---|---|
| `TokenSale_Fuzz` | 3 | Valid purchases produce correct tokens; price math precision within 1 unit; amounts below min always revert |
| `ChefVesting_Fuzz` | 5 | Vested amount monotonically increases; never exceeds total; zero before cliff; full at vestEnd; linear proportionality |
| `RevenueDistributor_Fuzz` | 2 | Sum of claims never exceeds reward pool; calculateReward matches manual computation |

### Invariant Tests (`InvariantTests.t.sol`)

| Suite | Handler | Invariants | Actions |
|---|---|---|---|
| `RMOTToken_Invariant` | `TokenHandler` (transfer, freeze, unfreeze) | `totalSupply == sum(balances)`, `totalSupply constant` | 128K random calls |
| `ChefVesting_Invariant` | `VestingHandler` (claim, warpForward) | `claimed <= allocated`, `vesting + chef + treasury = total` | 128K random calls |

### CI Pipeline

All tests run automatically on push/PR via `.github/workflows/contracts.yml`:

1. **Build** -- `forge build --sizes` (contract size check)
2. **Unit Tests** -- All 87 unit tests
3. **Fuzz Tests** -- 1,024 runs per fuzz test (4x local)
4. **Invariant Tests** -- 256 runs, 128K calls
5. **Gas Report** -- Uploaded as CI artifact

### Adding New Tests

1. Write the test in the appropriate `.t.sol` file using BTT naming
2. Use sub-contracts for logical grouping (e.g., `ContractName_Domain`)
3. Add a row to [../testing/CONTRACT_TEST_SPEC.md](../testing/CONTRACT_TEST_SPEC.md) with a unique ID
4. Run `forge test --match-test <name>` to verify
5. Run `make test-all` for full regression

---

## 6. 3-Tier Deployment Infrastructure

### Overview

```
Tier 1: Local (Anvil)          Tier 2: Integration (Tenderly)     Tier 3: Public (Base Sepolia)
─────────────────────          ──────────────────────────────      ─────────────────────────────
• Free, instant                • Persistent, shared                • Real testnet
• In-memory chain              • Visual debugger                   • Public transactions
• 10 pre-funded accounts       • Unlimited faucet                  • ~2s block time
• Reset on restart             • Team collaboration                • Basescan verified
• Chain ID: 31337              • Forks Base Sepolia state          • Chain ID: 84532
```

### Tier 1: Local Development (Anvil)

Anvil is Foundry's local Ethereum node. It runs entirely in-memory, mines instantly, and gives you 10 pre-funded accounts.

**Start the local chain:**

```bash
cd contracts
make anvil
# Or directly: anvil --chain-id 31337 --block-time 2
```

**Deploy contracts + seed test data:**

```bash
make deploy-local
# Deploys TokenFactory, creates test restaurant, registers identities, mints tokens
```

**Anvil default accounts (deterministic):**

| Account | Address | Role |
|---|---|---|
| #0 (Deployer/Admin) | `0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266` | Admin, deployer |
| #1 (Registrar) | `0x70997970C51812dc3A010C7d01b50e0d17dc79C8` | Backend KYC service |
| #2 (Compliance) | `0x3C44CdDdB6a900fa2b585dd299e03d12FA4293BC` | Compliance officer |
| #3 (SPV) | `0x90F79bf6EB2c4f870365E785982E1f101E93b906` | SPV treasury |
| #4 (Investor) | `0x15d34AAf54267DB7D7c367839AAf71A00a2C6A65` | Test investor |
| #5 (Chef) | `0x9965507D1a55bcC2695C58ba16FB37d819B0A4dc` | Test chef |

All accounts have 10,000 ETH. Private keys are deterministic -- see Anvil output.

**Connect frontend to local chain:**

```bash
NEXT_PUBLIC_CHAIN_ENV=local bun dev
```

### Tier 2: Integration Testing (Tenderly)

Tenderly Virtual TestNets are persistent, cloud-hosted chain forks with a built-in explorer and debugger.

**Setup (one-time):**

1. Create account at https://tenderly.co (free tier: 25M TU/month)
2. Create a project
3. Go to Virtual TestNets -> Create -> Fork "Base Sepolia"
4. Copy the RPC URL and Access Token
5. Set env vars:

```bash
TENDERLY_VIRTUAL_TESTNET_RPC_URL=https://virtual.base-sepolia.rpc.tenderly.co/...
TENDERLY_ACCESS_TOKEN=your-token
TENDERLY_VERIFIER_URL=https://virtual.base-sepolia.rpc.tenderly.co/.../verify/etherscan
```

**Deploy to Tenderly:**

```bash
make deploy-tenderly
```

**Why Tenderly over just local Anvil:**

- State persists between sessions (Anvil resets on restart)
- Team members share the same environment via RPC URL
- Visual transaction debugger with decoded call traces
- Unlimited faucet for any token (native, ERC-20)
- Contract verification with private source code
- CI/CD integration via GitHub Actions

**Connect frontend to Tenderly:**

```bash
NEXT_PUBLIC_CHAIN_ENV=tenderly bun dev
```

### Tier 3: Public Testnet (Base Sepolia)

Real public testnet. Use only after contracts are stable.

**Prerequisites:**

- Base Sepolia ETH from faucet: https://www.coinbase.com/faucets/base-ethereum-sepolia-faucet
- Basescan API key from: https://basescan.org/myapikey

**Deploy to Base Sepolia:**

```bash
make deploy-base-sepolia
```

**Connect frontend:**

```bash
NEXT_PUBLIC_CHAIN_ENV=base-sepolia bun dev
```

### Makefile Commands Reference

| Command | Description |
|---|---|
| `make anvil` | Start local Anvil node (chain ID 31337, 2s block time) |
| `make build` | Compile all contracts |
| `make test` | Run all 87 Foundry tests |
| `make test-gas` | Run tests with gas reporting |
| `make deploy-local` | Deploy Phase 1 only to local Anvil |
| `make deploy-local-full` | Deploy Phase 1+2 to local Anvil (all contracts + seed) |
| `make test-lifecycle` | Run cast-based end-to-end lifecycle test (requires Anvil + deploy) |
| `make deploy-tenderly` | Deploy to Tenderly Virtual TestNet |
| `make deploy-base-sepolia` | Deploy to Base Sepolia public testnet |
| `make abi` | Export all contract ABIs to `src/lib/contracts/abis/` |

---

## 7. Frontend Integration

### Chain Switching

The frontend uses a shared viem `publicClient` that reads the `NEXT_PUBLIC_CHAIN_ENV` environment variable:

```
NEXT_PUBLIC_CHAIN_ENV=local         -> http://127.0.0.1:8545 (Anvil)
NEXT_PUBLIC_CHAIN_ENV=tenderly      -> Tenderly Virtual TestNet RPC
NEXT_PUBLIC_CHAIN_ENV=base-sepolia  -> Base Sepolia via Alchemy (default)
```

This is configured in `src/lib/contracts/client.ts`. All hooks import from this shared client.

### Contract Hooks

| Hook | File | Read Functions | Contract |
|---|---|---|---|
| `useRMOTToken` | `src/hooks/useRMOTToken.ts` | `getTokenInfo()`, `getBalance()`, `isFrozen()` | RMOTToken |
| `useIdentityRegistry` | `src/hooks/useIdentityRegistry.ts` | `isVerified()`, `getIdentity()`, `getVerifiedCount()` | IdentityRegistry |
| `useTokenFactory` | `src/hooks/useTokenFactory.ts` | `getDeployment()`, `getDeploymentCount()` | TokenFactory |

### Contract Addresses

Managed in `src/lib/contracts/addresses.ts`. Each chain environment has its own set of addresses:

- `LOCAL` (31337) -- populated after `make deploy-local`
- `BASE_SEPOLIA` (84532) -- populated after `make deploy-base-sepolia`
- `BASE_MAINNET` (8453) -- populated before mainnet launch

### ABI Files

Compiled ABIs are in `src/lib/contracts/abis/`. Regenerate after contract changes:

```bash
cd contracts && make abi
```

Exports: `RMOTToken.json`, `IdentityRegistry.json`, `ComplianceModule.json`, `TokenFactory.json`, `TokenSale.json`, `ChefVesting.json`, `RevenueDistributor.json`, `MockUSDC.json`

---

## 8. Security Model

### Transfer Compliance Flow

Every RMOTToken transfer goes through this check sequence in `_update()`:

```
1. Is the token paused? -> revert
2. Is the sender frozen? -> revert
3. Is the recipient frozen? -> revert
4. ComplianceModule.canTransfer():
   a. Is sender KYC-verified? (IdentityRegistry)
   b. Is recipient KYC-verified?
   c. Is sender past lockup period?
   d. Is recipient's jurisdiction blacklisted?
   e. Would this exceed max holders for the jurisdiction?
   f. Would this exceed daily transfer volume limit?
5. If all pass -> execute transfer
6. ComplianceModule.transferred() -> update holder tracking
```

**Exceptions:**
- Minting (from = address(0)) bypasses compliance
- Burning (to = address(0)) bypasses compliance
- `forceTransfer()` bypasses all checks (for court orders)

### Emergency Procedures

| Action | Function | Who Can Call | Effect |
|---|---|---|---|
| Halt all transfers | `RMOTToken.pause()` | REGULATOR_ROLE | Immediate, global |
| Freeze one account | `RMOTToken.freeze(addr)` | COMPLIANCE_ROLE | Blocks all in/out for that account |
| Force recovery | `RMOTToken.forceTransfer()` | COMPLIANCE_ROLE | Move tokens despite freeze/compliance |
| Blacklist country | `ComplianceModule.blacklistJurisdiction()` | COMPLIANCE_ROLE | Blocks transfers to that country |

### Immutability Guarantees

- `spvEntity` is `immutable` -- cannot change after deployment
- After `MINTER_ROLE` is renounced, no new tokens can ever be minted
- TokenFactory records are append-only

### Security Patterns Applied

- **Custom Errors:** All contracts use custom errors (gas-efficient, descriptive) instead of string reverts
- **Storage Packing:** `Identity` struct in `IIdentityRegistry` packs `verified`+`countryCode`+`registeredAt` into one slot
- **SafeERC20:** All USDC transfers in Phase 2 contracts use `SafeERC20.safeTransfer` / `safeTransferFrom`
- **ReentrancyGuard:** Applied on all state-mutating external functions in TokenSale, ChefVesting, RevenueDistributor
- **CEI Pattern:** All contracts follow Check-Effects-Interactions ordering
- **NatSpec:** All public functions documented with `@notice`, `@param`, `@return`
- **Indexed Events:** All events have indexed parameters for efficient filtering

See [../LAUNCH_PLAN.md](../LAUNCH_PLAN.md) Sections 10-12 for the full security standards, audit readiness checklist, and Gnosis Safe integration plan.

---

## 9. Phase 2 Contracts

All Phase 2 contracts are implemented, tested (42 unit tests), and validated with Anvil end-to-end testing.

### TokenSale.sol

Handles investor RMOT purchases using USDC. KYC-gated via IdentityRegistry.

| Function | Access | Description |
|---|---|---|
| `purchase(usdcAmount)` | KYC-verified | Buy RMOT with USDC |
| `finalize()` | SALE_ADMIN_ROLE | End sale; send USDC to treasury or enable refunds |
| `claimRefund()` | contributor | Claim USDC refund if softcap not reached |
| `calculateTokenAmount(usdcAmount)` | view | Preview RMOT amount for given USDC |
| `remainingAllocation()` | view | USDC remaining until hard cap |
| `totalRaised` | view | Total USDC raised |
| `contributions(addr)` | view | Cumulative USDC contributed by investor |
| `finalized`, `refundsEnabled` | view | Sale state |

**Immutable Config:** `pricePerToken`, `softCap`, `hardCap`, `minPurchase`, `maxPurchase`, `saleStart`, `saleEnd`, `lockupDuration`

**Events:** `TokensPurchased`, `SaleFinalized`, `RefundClaimed`

**Security:** SafeERC20, ReentrancyGuard, KYC verification, cumulative max per investor, hard cap check, CEI pattern

### ChefVesting.sol

Manages RMOT vesting for chefs/co-owners with cliff and linear schedule.

| Function | Access | Description |
|---|---|---|
| `createSchedule(beneficiary, amount, cliffDuration, vestingDuration)` | VESTING_ADMIN_ROLE | Create a vesting schedule (pulls tokens via SafeERC20) |
| `claim()` | beneficiary | Claim vested tokens |
| `revoke(beneficiary)` | VESTING_ADMIN_ROLE | Clawback unvested tokens to treasury |
| `vestedAmount(beneficiary)` | view | Total vested (including already claimed) |
| `claimable(beneficiary)` | view | Currently claimable amount |
| `beneficiaryCount()` | view | Number of vesting beneficiaries |

**Storage:** `VestingSchedule` struct with `totalAmount`, `claimed`, `startTime`, `cliffEnd`, `vestEnd`, `revoked` (uses `uint64` for timestamps)

**Events:** `VestingCreated`, `TokensClaimed`, `VestingRevoked`

**Security:** SafeERC20, ReentrancyGuard, cliff enforcement, revoke returns unvested to treasury

### RevenueDistributor.sol

Distributes USDC revenue to RMOT holders on a pro-rata basis using an epoch-based snapshot pattern.

| Function | Access | Description |
|---|---|---|
| `createEpoch(rewardAmount)` | DISTRIBUTOR_ROLE | Deposit USDC for a new epoch |
| `registerShares(epochId, holders[], shares[])` | DISTRIBUTOR_ROLE | Register holder balances for an epoch |
| `finalizeEpoch(epochId)` | DISTRIBUTOR_ROLE | Lock epoch for claims |
| `claim(epochId)` | holder | Claim pro-rata USDC reward |
| `calculateReward(epochId, holder)` | view | Preview reward amount |
| `epochCount` | view | Number of epochs created |

**Flow:** createEpoch (deposit USDC) -> registerShares (batch) -> finalizeEpoch -> holders claim

**Events:** `EpochCreated`, `SharesRegistered`, `EpochFinalized`, `RewardClaimed`

**Security:** SafeERC20, ReentrancyGuard, double-claim prevention, epoch finalization gate

### MockUSDC.sol

Mintable ERC-20 with 6 decimals for local testing. Anyone can mint (dev-only, no access control).

### Token Allocation (30/30/30/10)

After initial mint to SPV treasury:

| Recipient | Allocation | Contract |
|---|---|---|
| TokenSale | 30% (300K RMOT) | Investors purchase via USDC |
| ChefVesting | 30% (300K RMOT) | 6-month cliff, 36-month linear vest |
| AI Engine | 30% (300K RMOT) | Direct transfer to AI Engine wallet |
| Performance Pool | 10% (100K RMOT) | Held by admin for performance incentives |

---

## 10. Anvil Integration Testing

### Full Lifecycle Test

The `test-full-lifecycle.sh` script runs 23 end-to-end tests using `cast` against a live Anvil node:

```bash
# Terminal 1: Start Anvil
cd contracts && make anvil

# Terminal 2: Deploy + Test
make deploy-local-full
make test-lifecycle
```

### What the Lifecycle Test Covers

| Section | Tests | What It Verifies |
|---|---|---|
| Initial State | 5 | Token name/symbol/supply, identity count, investor KYC |
| Token Allocation | 4 | 30/30/30/10 split across Sale, Vesting, AI, Perf |
| Token Purchase | 3 | Investor buys 10K RMOT with USDC, tracks raised + contribution |
| Chef Vesting | 2 | Claimable = 0 before cliff, vested = 0 before cliff |
| Freeze/Unfreeze | 2 | Freeze blocks transfers, unfreeze restores |
| Pause/Unpause | 2 | Global pause halts all transfers, unpause restores |
| Revenue Distribution | 2 | Create epoch, register shares, claim pro-rata USDC |
| Sale Finalization | 3 | Raise to softcap, finalize, verify no refunds |

### Testing Specific Scenarios with cast

```bash
RPC="http://127.0.0.1:8545"
DEPLOYER_KEY="0xac0974bec39a17e36ba4a6b4d238ff944bacb478cbed5efcae784d7bf4f2ff80"

# Check token balance
cast call $TOKEN "balanceOf(address)(uint256)" $INVESTOR --rpc-url $RPC

# Make a purchase (as investor)
cast send $USDC "approve(address,uint256)" $SALE 10000000000 --private-key $INVESTOR_KEY --rpc-url $RPC
cast send $SALE "purchase(uint256)" 10000000000 --private-key $INVESTOR_KEY --rpc-url $RPC

# Check vesting claimable
cast call $VESTING "claimable(address)(uint256)" $CHEF --rpc-url $RPC

# Create revenue epoch (as admin)
cast send $USDC "approve(address,uint256)" $REVENUE 10000000000 --private-key $DEPLOYER_KEY --rpc-url $RPC
cast send $REVENUE "createEpoch(uint256)" 10000000000 --private-key $DEPLOYER_KEY --rpc-url $RPC
```

---

## 11. Phase 3 Roadmap

These contracts are planned for Phase 3 (Weeks 9-12):

| Contract | Purpose |
|---|---|
| `RMUSD.sol` | RWA-backed stablecoin |
| `CollateralVault.sol` | ERC-4626 vault for RMOT collateral |
| `PriceOracle.sol` | Chainlink + custom restaurant data feeds |
| `LiquidationEngine.sol` | CDP-style liquidation |
| Gnosis Safe Integration | Multi-sig treasury per restaurant (see LAUNCH_PLAN.md Section 12) |

---

## Environment Variables

See `.env.example` for the full list. Key blockchain variables:

```bash
# Chain environment: local | tenderly | base-sepolia
NEXT_PUBLIC_CHAIN_ENV=local

# Alchemy (for Base Sepolia public RPC)
NEXT_PUBLIC_ALCHEMY_API_KEY=

# Tenderly (for integration testing)
TENDERLY_VIRTUAL_TESTNET_RPC_URL=
TENDERLY_ACCESS_TOKEN=
TENDERLY_VERIFIER_URL=

# Deployment
DEPLOYER_PRIVATE_KEY=
BASE_SEPOLIA_RPC_URL=https://sepolia.base.org
BASESCAN_API_KEY=
```
