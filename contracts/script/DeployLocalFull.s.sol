// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import {Script, console} from "forge-std/Script.sol";
import {RMOTToken} from "../src/RMOTToken.sol";
import {IdentityRegistry} from "../src/IdentityRegistry.sol";
import {ComplianceModule} from "../src/ComplianceModule.sol";
import {TokenSale} from "../src/TokenSale.sol";
import {ChefVesting} from "../src/ChefVesting.sol";
import {RevenueDistributor} from "../src/RevenueDistributor.sol";
import {MockUSDC} from "../src/mocks/MockUSDC.sol";

/// @title DeployLocalFull
/// @notice Deploys the FULL contract suite (Phase 1 + Phase 2) directly to Anvil.
///         Skips TokenFactory to avoid the 24KB code-size limit (factory embeds 3 contracts).
///         Seeds: identities, token allocations (30/30/30/10), investor USDC.
///
/// Usage:
///   anvil --chain-id 31337 --block-time 2
///   forge script script/DeployLocalFull.s.sol:DeployLocalFull \
///     --rpc-url http://127.0.0.1:8545 --broadcast -vvvv
contract DeployLocalFull is Script {
    // Anvil deterministic private keys / addresses
    uint256 constant DEPLOYER_KEY = 0xac0974bec39a17e36ba4a6b4d238ff944bacb478cbed5efcae784d7bf4f2ff80;
    address constant DEPLOYER   = 0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266;
    address constant REGISTRAR  = 0x70997970C51812dc3A010C7d01b50e0d17dc79C8;
    address constant COMPLIANCE = 0x3C44CdDdB6a900fa2b585dd299e03d12FA4293BC;
    address constant SPV        = 0x90F79bf6EB2c4f870365E785982E1f101E93b906;
    address constant INVESTOR   = 0x15d34AAf54267DB7D7c367839AAf71A00a2C6A65;
    address constant CHEF       = 0x9965507D1a55bcC2695C58ba16FB37d819B0A4dc;
    address constant AI_ENGINE  = 0x976EA74026E726554dB657fA54763abd0C3a0aa9;

    uint256 constant TOTAL_SUPPLY = 1_000_000 ether;
    uint256 constant INVESTOR_ALLOC = 300_000 ether;
    uint256 constant CHEF_ALLOC     = 300_000 ether;
    uint256 constant AI_ALLOC       = 300_000 ether;
    uint256 constant PERF_ALLOC     = 100_000 ether;

    uint256 constant PRICE_PER_TOKEN = 1_000_000; // $1 USDC per RMOT
    uint256 constant SOFT_CAP  = 50_000e6;
    uint256 constant HARD_CAP  = 300_000e6;
    uint256 constant MIN_BUY   = 100e6;
    uint256 constant MAX_BUY   = 100_000e6;

    function run() external {
        console.log("=== RMINT Full Local Deployment (Phase 1 + 2) ===");
        console.log("Chain ID:", block.chainid);
        console.log("");

        vm.startBroadcast(DEPLOYER_KEY);

        // === Phase 1: Deploy Core Suite Directly ===

        IdentityRegistry registry = new IdentityRegistry(DEPLOYER, REGISTRAR);
        console.log("[1/9] IdentityRegistry:", address(registry));

        ComplianceModule compliance = new ComplianceModule(DEPLOYER, COMPLIANCE, address(registry), address(0));
        console.log("[2/9] ComplianceModule:", address(compliance));

        RMOTToken token = new RMOTToken(
            "Bistro Nouveau Equity", "RMOT-BN",
            DEPLOYER, SPV,
            address(registry), address(compliance),
            "QmTestPpmHash123456789", "QmTestOaHash987654321"
        );
        compliance.setToken(address(token));
        console.log("[3/9] RMOTToken:", address(token));

        // Register identities
        bytes32 registrarRole = registry.REGISTRAR_ROLE();
        registry.grantRole(registrarRole, DEPLOYER);
        registry.registerIdentity(DEPLOYER, 840, keccak256("kyc-admin"));
        registry.registerIdentity(SPV, 840, keccak256("kyc-spv"));
        registry.registerIdentity(INVESTOR, 840, keccak256("kyc-investor"));
        registry.registerIdentity(CHEF, 840, keccak256("kyc-chef"));
        registry.registerIdentity(AI_ENGINE, 840, keccak256("kyc-ai"));
        console.log("[4/9] Registered 5 identities");

        // Mint total supply to SPV treasury
        token.mint(SPV, TOTAL_SUPPLY);
        token.renounceRole(token.MINTER_ROLE(), DEPLOYER);
        console.log("[5/9] Minted 1M RMOT to SPV, MINTER_ROLE renounced");

        // Set Reg D lockup on investor
        bytes32 compRole = compliance.COMPLIANCE_ROLE();
        compliance.grantRole(compRole, DEPLOYER);
        compliance.setLockup(INVESTOR, block.timestamp + 365 days);
        compliance.revokeRole(compRole, DEPLOYER);
        console.log("[6/9] Reg D lockup set on investor");

        // === Phase 2: MockUSDC + TokenSale + ChefVesting + RevenueDistributor ===

        MockUSDC usdc = new MockUSDC();
        usdc.mint(INVESTOR, 500_000e6);
        usdc.mint(DEPLOYER, 100_000e6);
        console.log("[7/9] MockUSDC:", address(usdc));

        // TokenSale
        TokenSale sale = new TokenSale(
            DEPLOYER, address(usdc), address(token), address(registry), SPV,
            PRICE_PER_TOKEN, SOFT_CAP, HARD_CAP, MIN_BUY, MAX_BUY,
            block.timestamp, block.timestamp + 30 days, 365 days
        );
        registry.registerIdentity(address(sale), 840, keccak256("kyc-sale"));

        // Fund sale with investor allocation via forceTransfer
        token.forceTransfer(SPV, address(sale), INVESTOR_ALLOC);
        console.log("[8/9] TokenSale:", address(sale), "(funded 300K RMOT)");

        // ChefVesting
        ChefVesting vesting = new ChefVesting(DEPLOYER, address(token), SPV);
        registry.registerIdentity(address(vesting), 840, keccak256("kyc-vesting"));
        token.forceTransfer(SPV, DEPLOYER, CHEF_ALLOC);
        token.approve(address(vesting), CHEF_ALLOC);
        vesting.createSchedule(CHEF, CHEF_ALLOC, 180 days, 1080 days);

        // Distribute remaining allocations
        token.forceTransfer(SPV, AI_ENGINE, AI_ALLOC);
        token.forceTransfer(SPV, DEPLOYER, PERF_ALLOC);

        // RevenueDistributor
        RevenueDistributor revenue = new RevenueDistributor(DEPLOYER, address(usdc), address(token));
        console.log("[9/9] ChefVesting:", address(vesting), " RevenueDistributor:", address(revenue));

        registry.revokeRole(registrarRole, DEPLOYER);

        vm.stopBroadcast();

        // Summary
        console.log("");
        console.log("==========================================");
        console.log("  FULL LOCAL DEPLOYMENT COMPLETE");
        console.log("==========================================");
        console.log("IdentityRegistry:  ", address(registry));
        console.log("ComplianceModule:  ", address(compliance));
        console.log("RMOT-BN Token:     ", address(token));
        console.log("MockUSDC:          ", address(usdc));
        console.log("TokenSale:         ", address(sale));
        console.log("ChefVesting:       ", address(vesting));
        console.log("RevenueDistributor:", address(revenue));
        console.log("==========================================");
    }
}
