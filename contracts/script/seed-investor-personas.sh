#!/usr/bin/env bash
# =============================================================================
# RMINT Investor Persona Seeder -- Anvil On-Chain State
# =============================================================================
# Seeds IdentityRegistry, MockUSDC balances, and ComplianceModule rules
# for 7 investor personas used by Playwright E2E journey tests.
#
# Prerequisites:
#   1. Anvil running:  anvil --chain-id 31337 --block-time 2
#   2. Contracts deployed via DeployLocalFull.s.sol
#
# Usage:
#   bash contracts/script/seed-investor-personas.sh
# =============================================================================

set -euo pipefail

RPC="http://127.0.0.1:8545"

# Admin keys (Anvil accounts #0-#2)
DEPLOYER_KEY="0xac0974bec39a17e36ba4a6b4d238ff944bacb478cbed5efcae784d7bf4f2ff80"
REGISTRAR_KEY="0x59c6995e998f97a5a0044966f0945389dc9e86dae88c7a8412f4603b6b78690d"
COMPLIANCE_KEY="0x5de4111afa1a4b94908f83103eb1f1706367c2e68ca870fc3fb9a804cdab365a"

# ─── Read deployed contract addresses from broadcast ───

BROADCAST_DIR="contracts/broadcast/DeployLocalFull.s.sol/31337"
BROADCAST_FILE=$(ls -t ${BROADCAST_DIR}/run-latest.json 2>/dev/null || echo "")
if [ -z "$BROADCAST_FILE" ]; then
  # Try from contracts/ working directory
  BROADCAST_DIR="broadcast/DeployLocalFull.s.sol/31337"
  BROADCAST_FILE=$(ls -t ${BROADCAST_DIR}/run-latest.json 2>/dev/null || echo "")
fi

if [ -z "$BROADCAST_FILE" ]; then
  echo "ERROR: No broadcast file found. Deploy first:"
  echo "  cd contracts && forge script script/DeployLocalFull.s.sol:DeployLocalFull --rpc-url $RPC --broadcast -vvvv"
  exit 1
fi

echo "Reading addresses from: $BROADCAST_FILE"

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

REGISTRY=$(get_contract_address "IdentityRegistry")
COMPLIANCE_ADDR=$(get_contract_address "ComplianceModule")
USDC=$(get_contract_address "MockUSDC")
TOKEN=$(get_contract_address "RMOTToken")

echo ""
echo "══════════════════════════════════════════════════════"
echo "  RMINT Investor Persona On-Chain Seeder"
echo "══════════════════════════════════════════════════════"
echo "  IdentityRegistry: $REGISTRY"
echo "  ComplianceModule: $COMPLIANCE_ADDR"
echo "  MockUSDC:         $USDC"
echo "  RMOTToken:        $TOKEN"
echo "══════════════════════════════════════════════════════"
echo ""

# ─── Helper: register identity ───
register_identity() {
  local label=$1
  local wallet=$2
  local country_code=$3
  local kyc_salt=$4

  local kyc_hash
  kyc_hash=$(cast keccak "text:${kyc_salt}")

  echo "  [$label] Registering identity: country=$country_code"
  cast send "$REGISTRY" \
    "registerIdentity(address,uint16,bytes32)" \
    "$wallet" "$country_code" "$kyc_hash" \
    --private-key "$REGISTRAR_KEY" --rpc-url "$RPC" > /dev/null 2>&1
}

# ─── Helper: mint USDC ───
mint_usdc() {
  local label=$1
  local wallet=$2
  local amount_usdc=$3

  local amount_raw=$(( amount_usdc * 1000000 ))
  echo "  [$label] Minting $amount_usdc USDC"
  cast send "$USDC" \
    "mint(address,uint256)" \
    "$wallet" "$amount_raw" \
    --private-key "$DEPLOYER_KEY" --rpc-url "$RPC" > /dev/null 2>&1
}

# ─── Helper: set Reg D lockup ───
set_lockup() {
  local label=$1
  local wallet=$2

  local expiry=$(( $(date +%s) + 31536000 ))
  echo "  [$label] Setting Reg D lockup (365 days)"
  cast send "$COMPLIANCE_ADDR" \
    "setLockup(address,uint256)" \
    "$wallet" "$expiry" \
    --private-key "$COMPLIANCE_KEY" --rpc-url "$RPC" > /dev/null 2>&1
}

# ─── Persona addresses (Anvil accounts #4-#10) ───

P1_ADDR="0x15d34AAf54267DB7D7c367839AAf71A00a2C6A65"   # us-ca-stripe
P2_ADDR="0x9965507D1a55bcC2695C58ba16FB37d819B0A4dc"   # us-ny-manual
P3_ADDR="0x14dC79964da2C08b23698B3D3cc7Ca32193d9955"   # uk-london-eoa
P4_ADDR="0x23618e81E3f5cdF7f54C3d65f7FBc0aBf5B21E8d"   # india-blocked
P5_ADDR="0xa0Ee7A142d267C1f36714E4a8F75612F20a79720"   # canada-toronto
P6_ADDR="0xBcd4042DE499D14e55001CcbB24a551F3b954096"   # us-tx-rejected
P7_ADDR="0x71bE63f3384f5fb98995898A86B02Fb2426c5788"   # us-fl-refund

# ─── Grant COMPLIANCE_ROLE to COMPLIANCE_KEY temporarily ───

echo "── Step 1: Granting temporary roles ──"

COMPLIANCE_ROLE=$(cast call "$COMPLIANCE_ADDR" "COMPLIANCE_ROLE()(bytes32)" --rpc-url "$RPC")
echo "  COMPLIANCE_ROLE: $COMPLIANCE_ROLE"

# ─── Step 2: Register identities ───

echo ""
echo "── Step 2: Registering investor identities ──"
echo ""

register_identity "us-ca-stripe"    "$P1_ADDR" 840 "kyc-alice-johnson-us-ca"
register_identity "us-ny-manual"    "$P2_ADDR" 840 "kyc-bob-martinez-us-ny"
register_identity "uk-london-eoa"   "$P3_ADDR" 826 "kyc-charlotte-evans-uk"
register_identity "india-blocked"   "$P4_ADDR" 356 "kyc-raj-patel-india"
register_identity "canada-toronto"  "$P5_ADDR" 124 "kyc-marie-tremblay-ca"
# P6 (us-tx-rejected) is intentionally NOT registered -- KYC rejected
register_identity "us-fl-refund"    "$P7_ADDR" 840 "kyc-sarah-thompson-us-fl"

echo ""
echo "  Skipped us-tx-rejected (P6) -- KYC rejected, no on-chain identity"

# ─── Step 3: Blacklist India (356) ───

echo ""
echo "── Step 3: Blacklisting jurisdictions ──"
echo ""

echo "  Blacklisting India (country code 356)"
cast send "$COMPLIANCE_ADDR" \
  "blacklistJurisdiction(uint16)" 356 \
  --private-key "$COMPLIANCE_KEY" --rpc-url "$RPC" > /dev/null 2>&1

# ─── Step 4: Mint USDC to all personas ───

echo ""
echo "── Step 4: Minting USDC balances ──"
echo ""

mint_usdc "us-ca-stripe"    "$P1_ADDR" 10000
mint_usdc "us-ny-manual"    "$P2_ADDR" 1000
mint_usdc "uk-london-eoa"   "$P3_ADDR" 60000
mint_usdc "india-blocked"   "$P4_ADDR" 10000
mint_usdc "canada-toronto"  "$P5_ADDR" 30000
mint_usdc "us-tx-rejected"  "$P6_ADDR" 5000
mint_usdc "us-fl-refund"    "$P7_ADDR" 15000

# ─── Step 5: Set Reg D lockups (US investors only) ───

echo ""
echo "── Step 5: Setting Reg D lockups (US investors) ──"
echo ""

set_lockup "us-ca-stripe"  "$P1_ADDR"
set_lockup "us-ny-manual"  "$P2_ADDR"
set_lockup "us-fl-refund"  "$P7_ADDR"

echo ""
echo "  Skipped non-US investors (UK, India, Canada) -- no Reg D lockup"
echo "  Skipped us-tx-rejected -- no on-chain identity"

# ─── Step 6: Verify state ───

echo ""
echo "── Step 6: Verification ──"
echo ""

verify_identity() {
  local label=$1
  local wallet=$2
  local verified
  verified=$(cast call "$REGISTRY" "isVerified(address)(bool)" "$wallet" --rpc-url "$RPC")
  local balance
  balance=$(cast call "$USDC" "balanceOf(address)(uint256)" "$wallet" --rpc-url "$RPC")
  echo "  $label: verified=$verified, USDC=$balance"
}

verify_identity "us-ca-stripe   " "$P1_ADDR"
verify_identity "us-ny-manual   " "$P2_ADDR"
verify_identity "uk-london-eoa  " "$P3_ADDR"
verify_identity "india-blocked  " "$P4_ADDR"
verify_identity "canada-toronto " "$P5_ADDR"
verify_identity "us-tx-rejected " "$P6_ADDR"
verify_identity "us-fl-refund   " "$P7_ADDR"

# Check blacklist
echo ""
INDIA_BLACKLISTED=$(cast call "$COMPLIANCE_ADDR" "jurisdictionBlacklisted(uint16)(bool)" 356 --rpc-url "$RPC")
echo "  India (356) blacklisted: $INDIA_BLACKLISTED"

echo ""
echo "══════════════════════════════════════════════════════"
echo "  Persona seeding complete. 7 investors ready."
echo "══════════════════════════════════════════════════════"
echo ""
