// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import {Test} from "forge-std/Test.sol";
import {TokenFactory} from "../src/TokenFactory.sol";
import {RMOTToken} from "../src/RMOTToken.sol";
import {IdentityRegistry} from "../src/IdentityRegistry.sol";

abstract contract TokenFactoryTestBase is Test {
    TokenFactory public factory;

    address admin = makeAddr("admin");
    address registrar = makeAddr("registrar");
    address complianceOfficer = makeAddr("complianceOfficer");
    address spv = makeAddr("spv");
    address investor = makeAddr("investor");

    bytes32 constant RESTAURANT_ID = keccak256("bistro-nouveau");
    uint16 constant US = 840;

    function setUp() public virtual {
        vm.prank(admin);
        factory = new TokenFactory(admin);
    }
}

contract TokenFactory_Deploy is TokenFactoryTestBase {
    function test_WhenAdminDeploys() public {
        vm.prank(admin);
        (address tokenAddr, address registryAddr, address complianceAddr) = factory.deployRestaurantToken(
            RESTAURANT_ID,
            "Bistro Nouveau Equity",
            "RMOT-BN",
            spv,
            registrar,
            complianceOfficer,
            "ipfs://Qm_ppm",
            "ipfs://Qm_oa"
        );

        assertTrue(tokenAddr != address(0));
        assertTrue(registryAddr != address(0));
        assertTrue(complianceAddr != address(0));

        assertEq(factory.deploymentCount(), 1);
        TokenFactory.RestaurantDeployment memory d = factory.getDeployment(RESTAURANT_ID);
        assertEq(d.token, tokenAddr);
        assertEq(d.identityRegistry, registryAddr);
        assertEq(d.complianceModule, complianceAddr);
        assertEq(d.spvEntity, spv);
        assertEq(d.name, "Bistro Nouveau Equity");
        assertEq(d.symbol, "RMOT-BN");

        RMOTToken token = RMOTToken(tokenAddr);
        assertEq(token.name(), "Bistro Nouveau Equity");
        assertEq(token.symbol(), "RMOT-BN");
        assertEq(token.spvEntity(), spv);
        assertEq(token.ppmHash(), "ipfs://Qm_ppm");
    }

    function test_WhenDeployed_EmitsEvent() public {
        vm.prank(admin);
        vm.expectEmit(true, false, false, false);
        emit TokenFactory.RestaurantTokenized(
            RESTAURANT_ID,
            address(0),
            address(0),
            address(0),
            spv,
            "Bistro Nouveau Equity",
            "RMOT-BN"
        );

        factory.deployRestaurantToken(
            RESTAURANT_ID,
            "Bistro Nouveau Equity",
            "RMOT-BN",
            spv,
            registrar,
            complianceOfficer,
            "ipfs://Qm_ppm",
            "ipfs://Qm_oa"
        );
    }

    function test_RevertWhen_DuplicateRestaurantId() public {
        vm.startPrank(admin);
        factory.deployRestaurantToken(
            RESTAURANT_ID,
            "Bistro Nouveau Equity",
            "RMOT-BN",
            spv,
            registrar,
            complianceOfficer,
            "ipfs://Qm_ppm",
            "ipfs://Qm_oa"
        );

        vm.expectRevert(abi.encodeWithSelector(TokenFactory.AlreadyDeployed.selector, RESTAURANT_ID));
        factory.deployRestaurantToken(
            RESTAURANT_ID,
            "Bistro Nouveau Equity",
            "RMOT-BN",
            spv,
            registrar,
            complianceOfficer,
            "ipfs://Qm_ppm",
            "ipfs://Qm_oa"
        );
        vm.stopPrank();
    }

    function test_RevertWhen_CallerNotDeployer() public {
        vm.prank(investor);
        vm.expectRevert();
        factory.deployRestaurantToken(
            RESTAURANT_ID,
            "Bistro Nouveau Equity",
            "RMOT-BN",
            spv,
            registrar,
            complianceOfficer,
            "ipfs://Qm_ppm",
            "ipfs://Qm_oa"
        );
    }
}

contract TokenFactory_E2E is TokenFactoryTestBase {
    function test_WhenFullFlow_DeployMintTransfer() public {
        vm.prank(admin);
        (address tokenAddr, address registryAddr,) = factory.deployRestaurantToken(
            RESTAURANT_ID,
            "Bistro Nouveau Equity",
            "RMOT-BN",
            spv,
            registrar,
            complianceOfficer,
            "ipfs://Qm_ppm",
            "ipfs://Qm_oa"
        );

        RMOTToken token = RMOTToken(tokenAddr);
        IdentityRegistry registry = IdentityRegistry(registryAddr);

        vm.startPrank(registrar);
        registry.registerIdentity(spv, US, keccak256("spv-kyc"));
        registry.registerIdentity(investor, US, keccak256("investor-kyc"));
        vm.stopPrank();

        vm.prank(admin);
        token.mint(spv, 1_000_000e18);

        assertEq(token.balanceOf(spv), 1_000_000e18);

        bytes32 minterRole = token.MINTER_ROLE();
        vm.prank(admin);
        token.renounceRole(minterRole, admin);

        vm.prank(admin);
        vm.expectRevert();
        token.mint(spv, 1e18);

        vm.prank(spv);
        token.transfer(investor, 10_000e18);

        assertEq(token.balanceOf(investor), 10_000e18);
        assertEq(token.totalSupply(), 1_000_000e18);
    }

    function test_WhenMultipleRestaurants_SeparateTokens() public {
        bytes32 rest1 = keccak256("restaurant-1");
        bytes32 rest2 = keccak256("restaurant-2");
        address spv2 = makeAddr("spv2");

        vm.startPrank(admin);

        (address token1,,) = factory.deployRestaurantToken(
            rest1, "Restaurant One", "RMOT-R1", spv, registrar, complianceOfficer, "ipfs://1", "ipfs://1oa"
        );

        (address token2,,) = factory.deployRestaurantToken(
            rest2, "Restaurant Two", "RMOT-R2", spv2, registrar, complianceOfficer, "ipfs://2", "ipfs://2oa"
        );

        vm.stopPrank();

        assertEq(factory.deploymentCount(), 2);
        assertTrue(token1 != token2);
        assertEq(RMOTToken(token1).name(), "Restaurant One");
        assertEq(RMOTToken(token2).name(), "Restaurant Two");
    }
}
