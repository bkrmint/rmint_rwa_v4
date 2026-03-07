#!/usr/bin/env bash
# =============================================================================
# RMINT Full Token Lifecycle -- Anvil Integration Test
# =============================================================================
# Prerequisites:
#   1. Anvil running:  anvil --chain-id 31337 --block-time 2
#   2. Deploy full suite:
#      forge script script/DeployLocalFull.s.sol:DeployLocalFull \
#        --rpc-url http://127.0.0.1:8545 --broadcast -vvvv
#   3. Copy the deployed contract addresses from the deployment output and
#      set them as environment variables (or update the defaults below).
#
# Usage:
#   bash script/test-full-lifecycle.sh
# =============================================================================

set -euo pipefail

RPC="http://127.0.0.1:8545"

# Anvil deterministic private keys
DEPLOYER_KEY="0xac0974bec39a17e36ba4a6b4d238ff944bacb478cbed5efcae784d7bf4f2ff80"
INVESTOR_KEY="0x47e179ec197488593b187f80a00eb0da91f1b9d0b13f8733639f19c30a34926a"  # Account #4
CHEF_KEY="0x8b3a350cf5c34c9194ca85829a2df0ec3153be0318b5e2d3348e872092edffba"        # Account #5

DEPLOYER="0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266"
INVESTOR="0x15d34AAf54267DB7D7c367839AAf71A00a2C6A65"
CHEF="0x9965507D1a55bcC2695C58ba16FB37d819B0A4dc"
SPV="0x90F79bf6EB2c4f870365E785982E1f101E93b906"

# Contract addresses -- these MUST be updated after deployment
# Read from the most recent broadcast file
BROADCAST_FILE=$(ls -t broadcast/DeployLocalFull.s.sol/31337/run-latest.json 2>/dev/null || echo "")
if [ -z "$BROADCAST_FILE" ]; then
  echo "ERROR: No broadcast file found. Deploy first with:"
  echo "  forge script script/DeployLocalFull.s.sol:DeployLocalFull --rpc-url $RPC --broadcast -vvvv"
  exit 1
fi

echo "Reading addresses from: $BROADCAST_FILE"

# Parse contract addresses from broadcast JSON (first match per contract name)
get_contract_address() {
  local name=$1
  python3 -c "
import json, sys
with open('$BROADCAST_FILE') as f:
    data = json.load(f)
for tx in data.get('transactions', []):
    if tx.get('contractName') == '$name' and tx.get('contractAddress'):
        print(tx['contractAddress'])
        sys.exit(0)
print('NOT_FOUND')
"
}

TOKEN=$(get_contract_address "RMOTToken")
REGISTRY=$(get_contract_address "IdentityRegistry")
COMPLIANCE=$(get_contract_address "ComplianceModule")
USDC=$(get_contract_address "MockUSDC")
SALE=$(get_contract_address "TokenSale")
VESTING=$(get_contract_address "ChefVesting")
REVENUE=$(get_contract_address "RevenueDistributor")

echo ""
echo "============================================="
echo "  RMINT Full Lifecycle Test"
echo "============================================="
echo "Token:       $TOKEN"
echo "Registry:    $REGISTRY"
echo "Compliance:  $COMPLIANCE"
echo "USDC:        $USDC"
echo "Sale:        $SALE"
echo "Vesting:     $VESTING"
echo "Revenue:     $REVENUE"
echo "============================================="
echo ""

PASS=0
FAIL=0
TOTAL=0

strip_cast_annotation() {
  echo "$1" | sed 's/ \[.*\]$//'
}

assert_eq() {
  local label=$1
  local expected=$2
  local actual
  actual=$(strip_cast_annotation "$3")
  TOTAL=$((TOTAL + 1))
  if [ "$expected" = "$actual" ]; then
    echo "  ✅ $label"
    PASS=$((PASS + 1))
  else
    echo "  ❌ $label (expected: $expected, got: $actual)"
    FAIL=$((FAIL + 1))
  fi
}

assert_gt() {
  local label=$1
  local threshold=$2
  local actual
  actual=$(strip_cast_annotation "$3")
  TOTAL=$((TOTAL + 1))
  if [ "$actual" -gt "$threshold" ] 2>/dev/null; then
    echo "  ✅ $label ($actual > $threshold)"
    PASS=$((PASS + 1))
  else
    echo "  ❌ $label (expected > $threshold, got: $actual)"
    FAIL=$((FAIL + 1))
  fi
}

# =============================================================================
# 1. Verify Initial State
# =============================================================================
echo "--- 1. Verify Initial State ---"

# Token name
NAME=$(cast call $TOKEN "name()(string)" --rpc-url $RPC)
assert_eq "Token name" '"Bistro Nouveau Equity"' "$NAME"

# Token symbol
SYMBOL=$(cast call $TOKEN "symbol()(string)" --rpc-url $RPC)
assert_eq "Token symbol" '"RMOT-BN"' "$SYMBOL"

# Total supply = 1,000,000 RMOT
SUPPLY=$(cast call $TOKEN "totalSupply()(uint256)" --rpc-url $RPC)
assert_eq "Total supply 1M" "1000000000000000000000000" "$SUPPLY"

# Identities registered
VERIFIED=$(cast call $REGISTRY "verifiedCount()(uint256)" --rpc-url $RPC)
assert_gt "Verified count >= 5" 4 "$VERIFIED"

# Investor is KYC verified
IS_VERIFIED=$(cast call $REGISTRY "isVerified(address)(bool)" $INVESTOR --rpc-url $RPC)
assert_eq "Investor KYC verified" "true" "$IS_VERIFIED"

echo ""

# =============================================================================
# 2. Token Allocation Check (30/30/30/10)
# =============================================================================
echo "--- 2. Token Allocation ---"

SALE_BAL=$(cast call $TOKEN "balanceOf(address)(uint256)" $SALE --rpc-url $RPC)
assert_eq "Sale contract has 300K RMOT" "300000000000000000000000" "$SALE_BAL"

VESTING_BAL=$(cast call $TOKEN "balanceOf(address)(uint256)" $VESTING --rpc-url $RPC)
assert_eq "Vesting contract has 300K RMOT" "300000000000000000000000" "$VESTING_BAL"

AI_ENGINE="0x976EA74026E726554dB657fA54763abd0C3a0aa9"
AI_BAL=$(cast call $TOKEN "balanceOf(address)(uint256)" $AI_ENGINE --rpc-url $RPC)
assert_eq "AI Engine has 300K RMOT" "300000000000000000000000" "$AI_BAL"

PERF_BAL=$(cast call $TOKEN "balanceOf(address)(uint256)" $DEPLOYER --rpc-url $RPC)
assert_eq "Perf pool (deployer) has 100K RMOT" "100000000000000000000000" "$PERF_BAL"

echo ""

# =============================================================================
# 3. Investor Purchases RMOT via TokenSale
# =============================================================================
echo "--- 3. Investor Token Purchase ---"

# Check investor USDC balance
INV_USDC_BEFORE=$(cast call $USDC "balanceOf(address)(uint256)" $INVESTOR --rpc-url $RPC)
echo "  Investor USDC before: $INV_USDC_BEFORE"

# Approve USDC spending
cast send $USDC "approve(address,uint256)" $SALE 10000000000 \
  --private-key $INVESTOR_KEY --rpc-url $RPC --quiet

# Purchase $10,000 worth of RMOT
cast send $SALE "purchase(uint256)" 10000000000 \
  --private-key $INVESTOR_KEY --rpc-url $RPC --quiet

INV_RMOT=$(cast call $TOKEN "balanceOf(address)(uint256)" $INVESTOR --rpc-url $RPC)
assert_eq "Investor received 10K RMOT" "10000000000000000000000" "$INV_RMOT"

RAISED=$(cast call $SALE "totalRaised()(uint256)" --rpc-url $RPC)
assert_eq "Sale totalRaised = 10K USDC" "10000000000" "$RAISED"

CONTRIB=$(cast call $SALE "contributions(address)(uint256)" $INVESTOR --rpc-url $RPC)
assert_eq "Investor contribution tracked" "10000000000" "$CONTRIB"

echo ""

# =============================================================================
# 4. Chef Vesting -- Check Schedule
# =============================================================================
echo "--- 4. Chef Vesting Schedule ---"

CLAIMABLE_NOW=$(cast call $VESTING "claimable(address)(uint256)" $CHEF --rpc-url $RPC)
assert_eq "Chef claimable now = 0 (before cliff)" "0" "$CLAIMABLE_NOW"

VESTED=$(cast call $VESTING "vestedAmount(address)(uint256)" $CHEF --rpc-url $RPC)
assert_eq "Chef vested now = 0 (before cliff)" "0" "$VESTED"

echo ""

# =============================================================================
# 5. Compliance -- Freeze/Unfreeze
# =============================================================================
echo "--- 5. Compliance: Freeze/Unfreeze ---"

# Freeze investor (deployer has COMPLIANCE_ROLE on token -- wait, we revoked it)
# Let's use the token admin directly
cast send $TOKEN "freeze(address)" $INVESTOR \
  --private-key $DEPLOYER_KEY --rpc-url $RPC --quiet

IS_FROZEN=$(cast call $TOKEN "frozen(address)(bool)" $INVESTOR --rpc-url $RPC)
assert_eq "Investor frozen" "true" "$IS_FROZEN"

# Unfreeze
cast send $TOKEN "unfreeze(address)" $INVESTOR \
  --private-key $DEPLOYER_KEY --rpc-url $RPC --quiet

IS_FROZEN=$(cast call $TOKEN "frozen(address)(bool)" $INVESTOR --rpc-url $RPC)
assert_eq "Investor unfrozen" "false" "$IS_FROZEN"

echo ""

# =============================================================================
# 6. Compliance -- Pause/Unpause
# =============================================================================
echo "--- 6. Compliance: Pause/Unpause ---"

cast send $TOKEN "pause()" \
  --private-key $DEPLOYER_KEY --rpc-url $RPC --quiet

PAUSED=$(cast call $TOKEN "paused()(bool)" --rpc-url $RPC)
assert_eq "Token paused" "true" "$PAUSED"

cast send $TOKEN "unpause()" \
  --private-key $DEPLOYER_KEY --rpc-url $RPC --quiet

PAUSED=$(cast call $TOKEN "paused()(bool)" --rpc-url $RPC)
assert_eq "Token unpaused" "false" "$PAUSED"

echo ""

# =============================================================================
# 7. Revenue Distribution
# =============================================================================
echo "--- 7. Revenue Distribution ---"

# Admin approves USDC for revenue distributor
cast send $USDC "approve(address,uint256)" $REVENUE 10000000000 \
  --private-key $DEPLOYER_KEY --rpc-url $RPC --quiet

# Create epoch with $10,000 USDC
cast send $REVENUE "createEpoch(uint256)" 10000000000 \
  --private-key $DEPLOYER_KEY --rpc-url $RPC --quiet

EPOCH_COUNT=$(cast call $REVENUE "epochCount()(uint256)" --rpc-url $RPC)
assert_eq "Epoch created" "1" "$EPOCH_COUNT"

# Register investor shares (10K RMOT out of 1M = 1%)
# Build calldata for registerShares
cast send $REVENUE \
  "registerShares(uint256,address[],uint256[])" \
  0 "[$INVESTOR]" "[10000000000000000000000]" \
  --private-key $DEPLOYER_KEY --rpc-url $RPC --quiet

# Finalize epoch
cast send $REVENUE "finalizeEpoch(uint256)" 0 \
  --private-key $DEPLOYER_KEY --rpc-url $RPC --quiet

# Check reward calculation
REWARD=$(cast call $REVENUE "calculateReward(uint256,address)(uint256)" 0 $INVESTOR --rpc-url $RPC)
assert_eq "Investor reward = 10K USDC (100%)" "10000000000" "$REWARD"

# Investor claims reward
cast send $REVENUE "claim(uint256)" 0 \
  --private-key $INVESTOR_KEY --rpc-url $RPC --quiet

INV_USDC_AFTER=$(cast call $USDC "balanceOf(address)(uint256)" $INVESTOR --rpc-url $RPC)
echo "  Investor USDC after claim: $INV_USDC_AFTER"

echo ""

# =============================================================================
# 8. Finalize Sale (soft cap reached)
# =============================================================================
echo "--- 8. Finalize Sale ---"

# Purchase more to hit soft cap ($50K)
cast send $USDC "approve(address,uint256)" $SALE 50000000000 \
  --private-key $INVESTOR_KEY --rpc-url $RPC --quiet

cast send $SALE "purchase(uint256)" 40000000000 \
  --private-key $INVESTOR_KEY --rpc-url $RPC --quiet

TOTAL_RAISED=$(cast call $SALE "totalRaised()(uint256)" --rpc-url $RPC)
assert_eq "Total raised = 50K USDC" "50000000000" "$TOTAL_RAISED"

# Finalize
cast send $SALE "finalize()" \
  --private-key $DEPLOYER_KEY --rpc-url $RPC --quiet

FINALIZED=$(cast call $SALE "finalized()(bool)" --rpc-url $RPC)
assert_eq "Sale finalized" "true" "$FINALIZED"

REFUNDS=$(cast call $SALE "refundsEnabled()(bool)" --rpc-url $RPC)
assert_eq "Refunds NOT enabled (softcap reached)" "false" "$REFUNDS"

echo ""

# =============================================================================
# Summary
# =============================================================================
echo "============================================="
echo "  TEST RESULTS: $PASS/$TOTAL passed"
if [ $FAIL -gt 0 ]; then
  echo "  ⚠️  $FAIL FAILED"
  echo "============================================="
  exit 1
else
  echo "  All tests passed!"
  echo "============================================="
  exit 0
fi
