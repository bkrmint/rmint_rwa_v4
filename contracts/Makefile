# RMINT Smart Contracts -- Development Commands
# ================================================
# Usage: cd contracts && make <target>

-include .env

.PHONY: all build test test-gas test-unit test-fuzz test-invariant test-all anvil deploy-local deploy-local-full deploy-tenderly deploy-base-sepolia clean abi test-lifecycle

# ------------------------------------------------
# Build & Test
# ------------------------------------------------

build:
	forge build

test:
	forge test -vv

test-gas:
	forge test --gas-report

clean:
	forge clean

# ------------------------------------------------
# Selective Test Targets
# ------------------------------------------------

test-unit:
	forge test --match-path "test/RMOTToken.t.sol" --match-path "test/IdentityRegistry.t.sol" --match-path "test/TokenFactory.t.sol" --match-path "test/TokenSale.t.sol" --match-path "test/ChefVesting.t.sol" --match-path "test/RevenueDistributor.t.sol" -vv

test-fuzz:
	forge test --match-path "test/FuzzTests.t.sol" -vv

test-invariant:
	forge test --match-path "test/InvariantTests.t.sol" -vv

test-all:
	forge test --summary

# Per-contract targets
test-rmot:
	forge test --match-contract "RMOTToken_" -vv

test-registry:
	forge test --match-contract "IdentityRegistry_" -vv

test-factory:
	forge test --match-contract "TokenFactory_" -vv

test-sale:
	forge test --match-contract "TokenSale_" -vv

test-vesting:
	forge test --match-contract "ChefVesting_" -vv

test-revenue:
	forge test --match-contract "RevenueDistributor_" -vv

# Pattern-based: run only revert tests
test-reverts:
	forge test --match-test "RevertWhen" -vv

# ------------------------------------------------
# Local Development (Anvil)
# ------------------------------------------------

anvil:
	anvil --chain-id 31337 --block-time 2

deploy-local:
	forge script script/DeployLocal.s.sol:DeployLocal \
		--rpc-url http://127.0.0.1:8545 \
		--broadcast \
		-vvvv

deploy-local-full:
	forge script script/DeployLocalFull.s.sol:DeployLocalFull \
		--rpc-url http://127.0.0.1:8545 \
		--broadcast \
		-vvvv

test-lifecycle:
	bash script/test-full-lifecycle.sh

# ------------------------------------------------
# Integration Testing (Tenderly Virtual TestNet)
# ------------------------------------------------

deploy-tenderly:
	@test -n "$(TENDERLY_VIRTUAL_TESTNET_RPC_URL)" || (echo "Error: TENDERLY_VIRTUAL_TESTNET_RPC_URL not set" && exit 1)
	@test -n "$(DEPLOYER_PRIVATE_KEY)" || (echo "Error: DEPLOYER_PRIVATE_KEY not set" && exit 1)
	forge script script/Deploy.s.sol:Deploy \
		--rpc-url $(TENDERLY_VIRTUAL_TESTNET_RPC_URL) \
		--broadcast \
		-vvvv

# ------------------------------------------------
# Public Testnet (Base Sepolia)
# ------------------------------------------------

deploy-base-sepolia:
	@test -n "$(BASE_SEPOLIA_RPC_URL)" || (echo "Error: BASE_SEPOLIA_RPC_URL not set" && exit 1)
	@test -n "$(DEPLOYER_PRIVATE_KEY)" || (echo "Error: DEPLOYER_PRIVATE_KEY not set" && exit 1)
	forge script script/Deploy.s.sol:Deploy \
		--rpc-url $(BASE_SEPOLIA_RPC_URL) \
		--broadcast \
		--verify \
		-vvvv

# ------------------------------------------------
# ABI Export (regenerate frontend ABIs after contract changes)
# ------------------------------------------------

abi:
	@mkdir -p ../src/lib/contracts/abis
	forge inspect RMOTToken abi --json > ../src/lib/contracts/abis/RMOTToken.json
	forge inspect IdentityRegistry abi --json > ../src/lib/contracts/abis/IdentityRegistry.json
	forge inspect ComplianceModule abi --json > ../src/lib/contracts/abis/ComplianceModule.json
	forge inspect TokenFactory abi --json > ../src/lib/contracts/abis/TokenFactory.json
	forge inspect TokenSale abi --json > ../src/lib/contracts/abis/TokenSale.json
	forge inspect ChefVesting abi --json > ../src/lib/contracts/abis/ChefVesting.json
	forge inspect RevenueDistributor abi --json > ../src/lib/contracts/abis/RevenueDistributor.json
	forge inspect MockUSDC abi --json > ../src/lib/contracts/abis/MockUSDC.json
	@echo "ABIs exported to src/lib/contracts/abis/"
