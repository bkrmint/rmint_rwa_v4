// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import {Script, console} from "forge-std/Script.sol";
import {TokenFactory} from "../src/TokenFactory.sol";
import {RMOTToken} from "../src/RMOTToken.sol";
import {IdentityRegistry} from "../src/IdentityRegistry.sol";
import {ComplianceModule} from "../src/ComplianceModule.sol";

/// @title DeployLocal
/// @notice Deploys the full contract suite to a local Anvil node with test data.
///         Creates a TokenFactory, deploys a test restaurant ("Bistro Nouveau"),
///         registers test identities, and mints tokens to the SPV treasury.
///
/// Usage:
///   anvil --chain-id 31337 --block-time 2
///   forge script script/DeployLocal.s.sol:DeployLocal \
///     --rpc-url http://127.0.0.1:8545 \
///     --broadcast \
///     -vvvv
///
/// Uses Anvil's default Account #0 as deployer (private key below is public/deterministic).
contract DeployLocal is Script {
    // Anvil default accounts (deterministic, well-known -- never use in production)
    uint256 constant DEPLOYER_KEY = 0xac0974bec39a17e36ba4a6b4d238ff944bacb478cbed5efcae784d7bf4f2ff80;
    address constant DEPLOYER   = 0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266;
    address constant REGISTRAR  = 0x70997970C51812dc3A010C7d01b50e0d17dc79C8;
    address constant COMPLIANCE = 0x3C44CdDdB6a900fa2b585dd299e03d12FA4293BC;
    address constant SPV        = 0x90F79bf6EB2c4f870365E785982E1f101E93b906;
    address constant INVESTOR   = 0x15d34AAf54267DB7D7c367839AAf71A00a2C6A65;
    address constant CHEF       = 0x9965507D1a55bcC2695C58ba16FB37d819B0A4dc;

    bytes32 constant RESTAURANT_ID = keccak256("bistro-nouveau");
    uint256 constant INITIAL_SUPPLY = 1_000_000 ether; // 1M tokens (18 decimals)

    function run() external {
        console.log("=== RMINT Local Deployment ===");
        console.log("Chain ID:", block.chainid);
        console.log("");

        vm.startBroadcast(DEPLOYER_KEY);

        // --- 1. Deploy TokenFactory ---
        TokenFactory factory = new TokenFactory(DEPLOYER);
        console.log("[1/5] TokenFactory deployed:", address(factory));

        // --- 2. Deploy test restaurant via factory ---
        (address tokenAddr, address registryAddr, address complianceAddr) = factory.deployRestaurantToken(
            RESTAURANT_ID,
            "Bistro Nouveau Equity",
            "RMOT-BN",
            SPV,
            REGISTRAR,
            COMPLIANCE,
            "QmTestPpmHash123456789",
            "QmTestOaHash987654321"
        );
        console.log("[2/5] Restaurant deployed:");
        console.log("  Token (RMOT-BN):", tokenAddr);
        console.log("  IdentityRegistry:", registryAddr);
        console.log("  ComplianceModule:", complianceAddr);

        // Get contract references for further calls
        RMOTToken token = RMOTToken(tokenAddr);
        IdentityRegistry registry = IdentityRegistry(registryAddr);

        // --- 3. Grant REGISTRAR_ROLE so deployer can register identities ---
        bytes32 registrarRole = registry.REGISTRAR_ROLE();
        registry.grantRole(registrarRole, DEPLOYER);

        // Register test identities (country code 840 = US)
        bytes32 kycHashAdmin = keccak256(abi.encodePacked("kyc-admin-test"));
        bytes32 kycHashInvestor = keccak256(abi.encodePacked("kyc-investor-test"));
        bytes32 kycHashChef = keccak256(abi.encodePacked("kyc-chef-test"));
        bytes32 kycHashSPV = keccak256(abi.encodePacked("kyc-spv-test"));

        registry.registerIdentity(DEPLOYER, 840, kycHashAdmin);
        registry.registerIdentity(INVESTOR, 840, kycHashInvestor);
        registry.registerIdentity(CHEF, 840, kycHashChef);
        registry.registerIdentity(SPV, 840, kycHashSPV);
        console.log("[3/5] Registered 4 identities (admin, investor, chef, SPV)");

        // Revoke extra REGISTRAR_ROLE from deployer (leave it on REGISTRAR address)
        registry.revokeRole(registrarRole, DEPLOYER);

        // --- 4. Mint initial supply to SPV treasury ---
        token.mint(SPV, INITIAL_SUPPLY);
        console.log("[4/5] Minted 1,000,000 RMOT-BN to SPV treasury");

        // --- 5. Set Reg D lockup (12 months from now) on investor ---
        ComplianceModule compliance = ComplianceModule(complianceAddr);
        bytes32 complianceRole = compliance.COMPLIANCE_ROLE();
        compliance.grantRole(complianceRole, DEPLOYER);
        compliance.setLockup(INVESTOR, block.timestamp + 365 days);
        compliance.revokeRole(complianceRole, DEPLOYER);
        console.log("[5/5] Set 12-month Reg D lockup on investor address");

        vm.stopBroadcast();

        // --- Summary ---
        console.log("");
        console.log("========================================");
        console.log("  LOCAL DEPLOYMENT COMPLETE");
        console.log("========================================");
        console.log("");
        console.log("TokenFactory:     ", address(factory));
        console.log("RMOT-BN Token:    ", tokenAddr);
        console.log("IdentityRegistry: ", registryAddr);
        console.log("ComplianceModule: ", complianceAddr);
        console.log("");
        console.log("Accounts:");
        console.log("  Admin/Deployer: ", DEPLOYER);
        console.log("  Registrar:      ", REGISTRAR);
        console.log("  Compliance:     ", COMPLIANCE);
        console.log("  SPV Treasury:   ", SPV);
        console.log("  Investor:       ", INVESTOR);
        console.log("  Chef:           ", CHEF);
        console.log("");
        console.log("Restaurant ID:    ", vm.toString(RESTAURANT_ID));
        console.log("Initial Supply:    1,000,000 RMOT-BN");
        console.log("========================================");
    }
}
