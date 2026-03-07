# RMINT Smart Contract Test Specification

**Version:** 1.0
**Date:** February 18, 2026
**Status:** Active -- updated as tests are added

---

## Summary Dashboard

| Suite | Unit | Fuzz | Invariant | Integration (cast) | Total |
|---|---|---|---|---|---|
| RMOTToken | 27 | -- | 2 | 8 | 37 |
| IdentityRegistry | 12 | -- | -- | 2 | 14 |
| ComplianceModule | (tested via RMOTToken) | -- | -- | 2 | 2 |
| TokenFactory | 6 | -- | -- | -- | 6 |
| TokenSale | 17 | 3 | -- | 5 | 25 |
| ChefVesting | 14 | 5 | 2 | 2 | 23 |
| RevenueDistributor | 11 | 2 | -- | 3 | 16 |
| **Total** | **87** | **10** | **4** | **23** | **124** |

### How to Run

```bash
cd contracts

# All unit tests
forge test -vv

# Specific contract
forge test --match-contract RMOTToken

# Specific function group
forge test --match-test "transfer"

# Only revert tests
forge test --match-test "RevertWhen"

# Only fuzz tests
forge test --match-test "testFuzz"

# Only invariant tests
forge test --match-test "invariant_"

# Integration tests (requires Anvil + deploy)
make anvil              # Terminal 1
make deploy-local-full  # Terminal 2
make test-lifecycle     # Terminal 2
```

---

## Naming Convention

| Pattern | When to Use | Example |
|---|---|---|
| `test_RevertWhen_Condition` | Expected revert | `test_RevertWhen_SenderFrozen` |
| `test_WhenCondition` | Happy path | `test_WhenBothPartiesVerified` |
| `test_GivenState_WhenAction` | State-dependent | `test_GivenLockupExpired_WhenTransfer` |
| `testFuzz_Description` | Property-based fuzz | `testFuzz_PurchaseAnyValidAmount` |
| `invariant_Description` | Protocol invariant | `invariant_TotalSupplyMatchesBalances` |

---

## RMOTToken (27 unit tests)

### constructor / ERC-20 basics

| ID | Test | Type | Requirement |
|---|---|---|---|
| RT-C01 | `test_name` | unit | ERC-20 name |
| RT-C02 | `test_symbol` | unit | ERC-20 symbol |
| RT-C03 | `test_decimals` | unit | ERC-20 decimals (18) |
| RT-C04 | `test_totalSupply` | unit | Total supply correctness |
| RT-C05 | `test_spvEntity` | unit | Immutable SPV address |
| RT-C06 | `test_ppmHash` | unit | PPM IPFS hash stored |

### transfer()

| ID | Test | Type | Requirement |
|---|---|---|---|
| RT-T01 | `test_transfer_betweenVerifiedAccounts` | unit | ERC-3643 compliant transfer |
| RT-T02 | `test_transfer_revertsIfSenderNotVerified` | unit | IdentityRegistry KYC gate |
| RT-T03 | `test_transfer_revertsIfRecipientNotVerified` | unit | IdentityRegistry KYC gate |

### Lockup (Reg D 12-month)

| ID | Test | Type | Requirement |
|---|---|---|---|
| RT-L01 | `test_lockup_blocksTransferBeforeExpiry` | unit | SEC Reg D 506(c) lockup |
| RT-L02 | `test_lockup_allowsTransferAfterExpiry` | unit | Lockup expiry releases |

### Jurisdiction blacklist

| ID | Test | Type | Requirement |
|---|---|---|---|
| RT-J01 | `test_blacklistedJurisdiction_blocksTransfer` | unit | Jurisdiction compliance |
| RT-J02 | `test_whitelistJurisdiction_allowsTransferAgain` | unit | Whitelist restoration |

### freeze / unfreeze

| ID | Test | Type | Requirement |
|---|---|---|---|
| RT-F01 | `test_freeze_blocksSenderTransfer` | unit | AML freeze (sender) |
| RT-F02 | `test_freeze_blocksRecipientTransfer` | unit | AML freeze (recipient) |
| RT-F03 | `test_unfreeze_allowsTransfer` | unit | Unfreeze restoration |

### pause / unpause

| ID | Test | Type | Requirement |
|---|---|---|---|
| RT-P01 | `test_pause_blocksAllTransfers` | unit | Emergency pause (ERC20Pausable) |
| RT-P02 | `test_unpause_allowsTransfers` | unit | Unpause restoration |

### forceTransfer()

| ID | Test | Type | Requirement |
|---|---|---|---|
| RT-FT01 | `test_forceTransfer_byComplianceRole` | unit | Court order recovery |

### mint()

| ID | Test | Type | Requirement |
|---|---|---|---|
| RT-M01 | `test_mint_onlyMinterRole` | unit | RBAC MINTER_ROLE |
| RT-M02 | `test_mint_byAdmin` | unit | Successful mint |

### burn()

| ID | Test | Type | Requirement |
|---|---|---|---|
| RT-B01 | `test_burn` | unit | ERC20Burnable |

### Role management

| ID | Test | Type | Requirement |
|---|---|---|---|
| RT-R01 | `test_renounceMinterRole` | unit | Supply immutability after renounce |

### Max holders per jurisdiction

| ID | Test | Type | Requirement |
|---|---|---|---|
| RT-MH01 | `test_maxHoldersPerJurisdiction` | unit | Jurisdiction holder cap |

### Daily transfer limit

| ID | Test | Type | Requirement |
|---|---|---|---|
| RT-DL01 | `test_dailyTransferLimit` | unit | Volume circuit breaker |

### Legal document updates

| ID | Test | Type | Requirement |
|---|---|---|---|
| RT-LD01 | `test_setPpmHash` | unit | PPM IPFS update |
| RT-LD02 | `test_setOperatingAgreementHash` | unit | OA IPFS update |

---

## IdentityRegistry (12 unit tests)

### registerIdentity()

| ID | Test | Type | Requirement |
|---|---|---|---|
| IR-R01 | `test_registerIdentity` | unit | Register + verify |
| IR-R02 | `test_registerIdentity_emitsEvent` | unit | Event emission |
| IR-R03 | `test_registerIdentity_revertsForNonRegistrar` | unit | RBAC REGISTRAR_ROLE |
| IR-R04 | `test_registerIdentity_revertsForZeroAddress` | unit | ZeroAddress custom error |
| IR-R05 | `test_registerIdentity_revertsIfAlreadyRegistered` | unit | AlreadyRegistered custom error |

### removeIdentity()

| ID | Test | Type | Requirement |
|---|---|---|---|
| IR-X01 | `test_removeIdentity` | unit | Remove + decrement count |
| IR-X02 | `test_removeIdentity_revertsIfNotRegistered` | unit | NotRegistered custom error |

### updateIdentity()

| ID | Test | Type | Requirement |
|---|---|---|---|
| IR-U01 | `test_updateIdentity` | unit | Update country + KYC hash |
| IR-U02 | `test_updateIdentity_revertsIfNotRegistered` | unit | NotRegistered custom error |

### View functions

| ID | Test | Type | Requirement |
|---|---|---|---|
| IR-V01 | `test_isVerified_returnsFalseForUnknown` | unit | Unknown wallet = not verified |
| IR-V02 | `test_multipleIdentities` | unit | Multiple users, correct counts |
| IR-V03 | `test_getIdentity_returnsFullStruct` | unit | Storage-packed struct returned |

---

## TokenFactory (6 unit tests)

### deployRestaurantToken()

| ID | Test | Type | Requirement |
|---|---|---|---|
| TF-D01 | `test_deployRestaurantToken` | unit | Full 3-contract deployment + records |
| TF-D02 | `test_deployRestaurantToken_emitsEvent` | unit | RestaurantTokenized event |
| TF-D03 | `test_deployRestaurantToken_revertsForDuplicate` | unit | AlreadyDeployed custom error |
| TF-D04 | `test_deployRestaurantToken_revertsForNonDeployer` | unit | RBAC DEPLOYER_ROLE |

### End-to-end flows

| ID | Test | Type | Requirement |
|---|---|---|---|
| TF-E01 | `test_fullFlow_deployMintAndTransfer` | unit | Deploy -> register -> mint -> renounce -> transfer |
| TF-E02 | `test_multipleRestaurants` | unit | Two restaurants, separate tokens |

---

## TokenSale (17 unit tests)

### purchase()

| ID | Test | Type | Requirement |
|---|---|---|---|
| TS-P01 | `test_purchase_basic` | unit | Buy RMOT with USDC |
| TS-P02 | `test_purchase_multipleBuys` | unit | Cumulative purchases tracked |
| TS-P03 | `test_purchase_revertsIfNotKyc` | unit | KYC gate (IdentityRegistry) |
| TS-P04 | `test_purchase_revertsIfBelowMin` | unit | Min purchase limit |
| TS-P05 | `test_purchase_revertsIfExceedsMax` | unit | Max per-investor cap |
| TS-P06 | `test_purchase_revertsIfExceedsHardCap` | unit | Hard cap enforcement |
| TS-P07 | `test_purchase_revertsIfSaleNotStarted` | unit | Sale timing (before start) |
| TS-P08 | `test_purchase_revertsIfSaleEnded` | unit | Sale timing (after end) |
| TS-P09 | `test_purchase_revertsIfZeroAmount` | unit | Zero amount guard |

### finalize()

| ID | Test | Type | Requirement |
|---|---|---|---|
| TS-F01 | `test_finalize_softCapReached` | unit | USDC to treasury, unsold returned |
| TS-F02 | `test_finalize_softCapNotReached_enablesRefunds` | unit | Refund mode enabled |
| TS-F03 | `test_finalize_revertsIfAlreadyFinalized` | unit | Double-finalize prevention |

### claimRefund()

| ID | Test | Type | Requirement |
|---|---|---|---|
| TS-R01 | `test_claimRefund` | unit | Investor gets USDC back |
| TS-R02 | `test_claimRefund_revertsIfNotEnabled` | unit | RefundsNotEnabled custom error |
| TS-R03 | `test_claimRefund_revertsIfNothingToRefund` | unit | NothingToRefund custom error |

### View functions

| ID | Test | Type | Requirement |
|---|---|---|---|
| TS-V01 | `test_calculateTokenAmount` | unit | Price math: USDC -> RMOT |
| TS-V02 | `test_remainingAllocation` | unit | Hard cap tracking |

---

## ChefVesting (14 unit tests)

### createSchedule()

| ID | Test | Type | Requirement |
|---|---|---|---|
| CV-C01 | `test_createSchedule` | unit | Schedule created, tokens locked |
| CV-C02 | `test_createSchedule_revertsIfDuplicate` | unit | ScheduleAlreadyExists error |
| CV-C03 | `test_createSchedule_revertsIfZeroAmount` | unit | ZeroAmount error |
| CV-C04 | `test_createSchedule_revertsIfInvalid` | unit | InvalidSchedule (cliff > vest) |

### claim()

| ID | Test | Type | Requirement |
|---|---|---|---|
| CV-CL01 | `test_claim_revertsBeforeCliff` | unit | 6-month cliff enforced |
| CV-CL02 | `test_claim_afterCliff` | unit | Partial vest at cliff |
| CV-CL03 | `test_claim_afterFullVest` | unit | 100% vest at 36 months |
| CV-CL04 | `test_claim_incrementally` | unit | Claim at 50%, then 100% |
| CV-CL05 | `test_claim_revertsIfNothingToClaim` | unit | Double-claim prevention |
| CV-CL06 | `test_claim_revertsIfNoSchedule` | unit | NoSchedule error |

### revoke()

| ID | Test | Type | Requirement |
|---|---|---|---|
| CV-RV01 | `test_revoke` | unit | Unvested tokens returned to treasury |
| CV-RV02 | `test_revoke_chefCanStillClaimVested` | unit | Revoked schedule blocks claims |

### View functions

| ID | Test | Type | Requirement |
|---|---|---|---|
| CV-V01 | `test_claimable_view` | unit | Correct claimable amount |
| CV-V02 | `test_vestedAmount_view` | unit | Correct vested amount |

---

## RevenueDistributor (11 unit tests)

### createEpoch()

| ID | Test | Type | Requirement |
|---|---|---|---|
| RD-E01 | `test_createEpoch` | unit | USDC deposited, epoch recorded |
| RD-E02 | `test_createEpoch_revertsIfZeroReward` | unit | ZeroReward error |

### registerShares()

| ID | Test | Type | Requirement |
|---|---|---|---|
| RD-S01 | `test_registerShares` | unit | Holder balances registered |
| RD-S02 | `test_registerShares_revertsIfFinalized` | unit | EpochAlreadyFinalized error |

### claim()

| ID | Test | Type | Requirement |
|---|---|---|---|
| RD-C01 | `test_claim_proRata` | unit | 60/40 split correct |
| RD-C02 | `test_claim_revertsIfNotFinalized` | unit | EpochNotFinalized error |
| RD-C03 | `test_claim_revertsIfAlreadyClaimed` | unit | AlreadyClaimed error |
| RD-C04 | `test_claim_revertsIfNoShares` | unit | NoShares error |

### Multi-scenario

| ID | Test | Type | Requirement |
|---|---|---|---|
| RD-M01 | `test_multipleEpochs` | unit | Two epochs, both claimable |
| RD-M02 | `test_threeWaySplit` | unit | 30/30/40 three-way split |

### View functions

| ID | Test | Type | Requirement |
|---|---|---|---|
| RD-V01 | `test_calculateReward` | unit | Preview reward amounts |

---

## Anvil Integration Tests (23 tests via cast)

These run against a live local chain using `script/test-full-lifecycle.sh`.

### Initial state verification

| ID | Test | Requirement |
|---|---|---|
| INT-01 | Token name = "Bistro Nouveau Equity" | ERC-20 metadata |
| INT-02 | Token symbol = "RMOT-BN" | ERC-20 metadata |
| INT-03 | Total supply = 1,000,000 RMOT | Initial mint |
| INT-04 | Verified identity count >= 5 | IdentityRegistry seeding |
| INT-05 | Investor is KYC verified | IdentityRegistry |

### Token allocation (30/30/30/10)

| ID | Test | Requirement |
|---|---|---|
| INT-06 | Sale contract holds 300K RMOT | 30% investor allocation |
| INT-07 | Vesting contract holds 300K RMOT | 30% chef allocation |
| INT-08 | AI Engine holds 300K RMOT | 30% AI allocation |
| INT-09 | Deployer holds 100K RMOT (perf pool) | 10% performance pool |

### Token purchase

| ID | Test | Requirement |
|---|---|---|
| INT-10 | Investor buys 10K RMOT with USDC | TokenSale.purchase() |
| INT-11 | totalRaised = 10K USDC | Sale accounting |
| INT-12 | Contribution tracked per investor | Contribution mapping |

### Chef vesting

| ID | Test | Requirement |
|---|---|---|
| INT-13 | Claimable = 0 before cliff | Cliff enforcement |
| INT-14 | Vested = 0 before cliff | Vesting curve |

### Compliance: freeze / unfreeze

| ID | Test | Requirement |
|---|---|---|
| INT-15 | Investor frozen | freeze() works on-chain |
| INT-16 | Investor unfrozen | unfreeze() works on-chain |

### Compliance: pause / unpause

| ID | Test | Requirement |
|---|---|---|
| INT-17 | Token paused | Global pause |
| INT-18 | Token unpaused | Global unpause |

### Revenue distribution

| ID | Test | Requirement |
|---|---|---|
| INT-19 | Epoch created | createEpoch() on-chain |
| INT-20 | Investor reward = 10K USDC | Pro-rata claim |

### Sale finalization

| ID | Test | Requirement |
|---|---|---|
| INT-21 | Total raised = 50K USDC (softcap) | Cumulative raise |
| INT-22 | Sale finalized | finalize() on-chain |
| INT-23 | Refunds NOT enabled (softcap met) | Softcap branch |

---

## Fuzz Tests (10 tests in `FuzzTests.t.sol`)

### TokenSale_Fuzz (3 tests)

| ID | Test | Runs | Property |
|---|---|---|---|
| FZ-TS01 | `testFuzz_PurchaseAnyValidAmount` | 256 | Any amount in [min, max] produces correct tokens and accounting |
| FZ-TS02 | `testFuzz_PriceMathPrecision` | 256 | USDC-to-RMOT conversion rounding error <= 1 unit |
| FZ-TS03 | `testFuzz_RevertWhen_BelowMin` | 256 | Amounts below minPurchase always revert |

### ChefVesting_Fuzz (5 tests)

| ID | Test | Runs | Property |
|---|---|---|---|
| FZ-CV01 | `testFuzz_VestedAmountMonotonic` | 256 | vestedAmount(t2) >= vestedAmount(t1) for t2 >= t1 |
| FZ-CV02 | `testFuzz_VestedNeverExceedsTotal` | 256 | vestedAmount <= totalAmount at any time |
| FZ-CV03 | `testFuzz_CliffBoundary` | 256 | vestedAmount == 0 for all t < cliff |
| FZ-CV04 | `testFuzz_FullVestAtEnd` | 256 | vestedAmount == totalAmount for t >= vestEnd |
| FZ-CV05 | `testFuzz_LinearProportionality` | 256 | vestedAmount ~= totalAmount * t / vestDuration (within 1 token) |

### RevenueDistributor_Fuzz (2 tests)

| ID | Test | Runs | Property |
|---|---|---|---|
| FZ-RD01 | `testFuzz_ClaimsNeverExceedReward` | 256 | sum(all claims) <= totalReward for any shares distribution |
| FZ-RD02 | `testFuzz_CalculateRewardConsistency` | 256 | calculateReward matches manual (totalReward * shares / totalShares) |

---

## Invariant Tests (4 tests in `InvariantTests.t.sol`)

### RMOTToken_Invariant (2 invariants, `TokenHandler`)

| ID | Invariant | Calls/Run | Property |
|---|---|---|---|
| INV-RT01 | `invariant_TotalSupplyMatchesBalances` | 128,000 | sum(balanceOf(all actors)) == totalSupply() |
| INV-RT02 | `invariant_TotalSupplyConstant` | 128,000 | totalSupply() unchanged (no mint/burn in handler) |

Handler actions: `transfer(fromIdx, toIdx, amount)`, `freeze(actorIdx)`, `unfreeze(actorIdx)`

### ChefVesting_Invariant (2 invariants, `VestingHandler`)

| ID | Invariant | Calls/Run | Property |
|---|---|---|---|
| INV-CV01 | `invariant_VestingNeverExceedsTotal` | 128,000 | sum(chef balances) <= totalAllocated |
| INV-CV02 | `invariant_VestingTokensConserved` | 128,000 | vestingBal + chefBals <= totalAllocated |

Handler actions: `claim(chefIdx)`, `warpForward(seconds)`

---

## Test Gaps / Planned Additions

| Category | What's Missing | Priority | Status |
|---|---|---|---|
| Static analysis | Slither scan | Medium | Pre-audit |
| Fork test | Tenderly Virtual TestNet | Low | Pre-deployment |

---

## How to Add a New Test

1. Write the test function in the appropriate `.t.sol` file
2. Follow the naming convention: `test_RevertWhen_*`, `test_When*`, `testFuzz_*`, `invariant_*`
3. Add a row to the corresponding table in this document with a unique ID
4. Run `forge test --match-test <yourTestName>` to verify
5. Run `forge test` to ensure no regressions
