// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import {Test} from "forge-std/Test.sol";
import {RMOTToken} from "../src/RMOTToken.sol";
import {IdentityRegistry} from "../src/IdentityRegistry.sol";
import {ComplianceModule} from "../src/ComplianceModule.sol";

abstract contract RMOTTokenTestBase is Test {
    RMOTToken public token;
    IdentityRegistry public registry;
    ComplianceModule public compliance;

    address admin = makeAddr("admin");
    address registrar = makeAddr("registrar");
    address complianceOfficer = makeAddr("complianceOfficer");
    address spv = makeAddr("spv");
    address treasury = makeAddr("treasury");
    address alice = makeAddr("alice");
    address bob = makeAddr("bob");

    uint16 constant US = 840;
    uint16 constant UK = 826;
    uint256 constant TOTAL_SUPPLY = 1_000_000e18;

    function setUp() public virtual {
        vm.startPrank(admin);

        registry = new IdentityRegistry(admin, registrar);
        compliance = new ComplianceModule(admin, complianceOfficer, address(registry), address(0));

        token = new RMOTToken(
            "Bistro Nouveau Equity",
            "RMOT-BN",
            admin,
            spv,
            address(registry),
            address(compliance),
            "ipfs://Qm_ppm_hash",
            "ipfs://Qm_oa_hash"
        );

        compliance.setToken(address(token));

        vm.stopPrank();

        vm.startPrank(registrar);
        registry.registerIdentity(treasury, US, keccak256("treasury-kyc"));
        registry.registerIdentity(alice, US, keccak256("alice-kyc"));
        registry.registerIdentity(bob, UK, keccak256("bob-kyc"));
        vm.stopPrank();

        vm.prank(admin);
        token.mint(treasury, TOTAL_SUPPLY);
    }
}

contract RMOTToken_Constructor is RMOTTokenTestBase {
    function test_WhenDeployed_NameIsSet() public view {
        assertEq(token.name(), "Bistro Nouveau Equity");
    }

    function test_WhenDeployed_SymbolIsSet() public view {
        assertEq(token.symbol(), "RMOT-BN");
    }

    function test_WhenDeployed_DecimalsIs18() public view {
        assertEq(token.decimals(), 18);
    }

    function test_WhenDeployed_TotalSupplyMatches() public view {
        assertEq(token.totalSupply(), TOTAL_SUPPLY);
    }

    function test_WhenDeployed_SpvEntityIsImmutable() public view {
        assertEq(token.spvEntity(), spv);
    }

    function test_WhenDeployed_PpmHashStored() public view {
        assertEq(token.ppmHash(), "ipfs://Qm_ppm_hash");
    }
}

contract RMOTToken_Transfer is RMOTTokenTestBase {
    function test_WhenBothPartiesVerified() public {
        vm.prank(treasury);
        token.transfer(alice, 1000e18);

        assertEq(token.balanceOf(alice), 1000e18);
        assertEq(token.balanceOf(treasury), TOTAL_SUPPLY - 1000e18);
    }

    function test_RevertWhen_SenderNotVerified() public {
        address unverified = makeAddr("unverified");

        vm.prank(admin);
        token.forceTransfer(treasury, unverified, 100e18);

        vm.prank(unverified);
        vm.expectRevert(abi.encodeWithSelector(RMOTToken.TransferNotCompliant.selector, unverified, alice, 50e18));
        token.transfer(alice, 50e18);
    }

    function test_RevertWhen_RecipientNotVerified() public {
        address unverified = makeAddr("unverified");

        vm.prank(treasury);
        vm.expectRevert(abi.encodeWithSelector(RMOTToken.TransferNotCompliant.selector, treasury, unverified, 100e18));
        token.transfer(unverified, 100e18);
    }
}

contract RMOTToken_Lockup is RMOTTokenTestBase {
    function test_RevertWhen_LockupNotExpired() public {
        vm.prank(complianceOfficer);
        compliance.setLockup(alice, block.timestamp + 365 days);

        vm.prank(treasury);
        token.transfer(alice, 1000e18);

        vm.prank(alice);
        vm.expectRevert(abi.encodeWithSelector(RMOTToken.TransferNotCompliant.selector, alice, bob, 500e18));
        token.transfer(bob, 500e18);
    }

    function test_GivenLockupExpired_WhenTransfer() public {
        uint256 lockupEnd = block.timestamp + 365 days;

        vm.prank(complianceOfficer);
        compliance.setLockup(alice, lockupEnd);

        vm.prank(treasury);
        token.transfer(alice, 1000e18);

        vm.warp(lockupEnd + 1);

        vm.prank(alice);
        token.transfer(bob, 500e18);

        assertEq(token.balanceOf(bob), 500e18);
    }
}

contract RMOTToken_Jurisdiction is RMOTTokenTestBase {
    function test_RevertWhen_JurisdictionBlacklisted() public {
        vm.prank(complianceOfficer);
        compliance.blacklistJurisdiction(UK);

        vm.prank(treasury);
        vm.expectRevert(abi.encodeWithSelector(RMOTToken.TransferNotCompliant.selector, treasury, bob, 100e18));
        token.transfer(bob, 100e18);
    }

    function test_GivenJurisdictionWhitelisted_WhenTransfer() public {
        vm.startPrank(complianceOfficer);
        compliance.blacklistJurisdiction(UK);
        compliance.whitelistJurisdiction(UK);
        vm.stopPrank();

        vm.prank(treasury);
        token.transfer(bob, 100e18);
        assertEq(token.balanceOf(bob), 100e18);
    }
}

contract RMOTToken_Freeze is RMOTTokenTestBase {
    function test_RevertWhen_SenderFrozen() public {
        vm.prank(treasury);
        token.transfer(alice, 1000e18);

        vm.prank(admin);
        token.freeze(alice);

        vm.prank(alice);
        vm.expectRevert(abi.encodeWithSelector(RMOTToken.AccountFrozenError.selector, alice));
        token.transfer(bob, 500e18);
    }

    function test_RevertWhen_RecipientFrozen() public {
        vm.prank(admin);
        token.freeze(bob);

        vm.prank(treasury);
        vm.expectRevert(abi.encodeWithSelector(RMOTToken.AccountFrozenError.selector, bob));
        token.transfer(bob, 100e18);
    }

    function test_GivenUnfrozen_WhenTransfer() public {
        vm.prank(treasury);
        token.transfer(alice, 1000e18);

        vm.startPrank(admin);
        token.freeze(alice);
        token.unfreeze(alice);
        vm.stopPrank();

        vm.prank(alice);
        token.transfer(bob, 500e18);
        assertEq(token.balanceOf(bob), 500e18);
    }
}

contract RMOTToken_Pause is RMOTTokenTestBase {
    function test_RevertWhen_Paused() public {
        vm.prank(admin);
        token.pause();

        vm.prank(treasury);
        vm.expectRevert();
        token.transfer(alice, 100e18);
    }

    function test_GivenUnpaused_WhenTransfer() public {
        vm.startPrank(admin);
        token.pause();
        token.unpause();
        vm.stopPrank();

        vm.prank(treasury);
        token.transfer(alice, 100e18);
        assertEq(token.balanceOf(alice), 100e18);
    }
}

contract RMOTToken_ForceTransfer is RMOTTokenTestBase {
    function test_WhenComplianceRoleForceTransfers() public {
        vm.prank(treasury);
        token.transfer(alice, 1000e18);

        vm.startPrank(admin);
        token.freeze(alice);
        token.forceTransfer(alice, bob, 1000e18);
        vm.stopPrank();

        assertEq(token.balanceOf(bob), 1000e18);
        assertEq(token.balanceOf(alice), 0);
    }
}

contract RMOTToken_Mint is RMOTTokenTestBase {
    function test_RevertWhen_CallerLacksMinterRole() public {
        vm.prank(alice);
        vm.expectRevert();
        token.mint(alice, 1000e18);
    }

    function test_WhenAdminMints() public {
        uint256 before = token.totalSupply();
        vm.prank(admin);
        token.mint(alice, 500e18);
        assertEq(token.totalSupply(), before + 500e18);
    }
}

contract RMOTToken_Burn is RMOTTokenTestBase {
    function test_WhenHolderBurns() public {
        vm.prank(treasury);
        token.burn(100e18);
        assertEq(token.totalSupply(), TOTAL_SUPPLY - 100e18);
    }
}

contract RMOTToken_Roles is RMOTTokenTestBase {
    function test_GivenMinterRenounced_RevertWhen_Mint() public {
        bytes32 minterRole = token.MINTER_ROLE();

        vm.startPrank(admin);
        token.renounceRole(minterRole, admin);
        vm.stopPrank();

        vm.prank(admin);
        vm.expectRevert();
        token.mint(alice, 100e18);
    }
}

contract RMOTToken_MaxHolders is RMOTTokenTestBase {
    function test_RevertWhen_MaxHoldersExceeded() public {
        vm.prank(complianceOfficer);
        compliance.setMaxHoldersPerJurisdiction(US, 1);

        vm.prank(treasury);
        token.transfer(alice, 100e18);

        address charlie = makeAddr("charlie");
        vm.prank(registrar);
        registry.registerIdentity(charlie, US, keccak256("charlie-kyc"));

        vm.prank(treasury);
        vm.expectRevert(abi.encodeWithSelector(RMOTToken.TransferNotCompliant.selector, treasury, charlie, 50e18));
        token.transfer(charlie, 50e18);
    }
}

contract RMOTToken_DailyLimit is RMOTTokenTestBase {
    function test_RevertWhen_DailyLimitExceeded() public {
        vm.prank(complianceOfficer);
        compliance.setMaxDailyTransfer(500e18);

        vm.prank(treasury);
        token.transfer(alice, 400e18);

        vm.prank(treasury);
        token.transfer(bob, 100e18);

        vm.prank(treasury);
        vm.expectRevert(abi.encodeWithSelector(RMOTToken.TransferNotCompliant.selector, treasury, alice, 1e18));
        token.transfer(alice, 1e18);
    }
}

contract RMOTToken_LegalDocs is RMOTTokenTestBase {
    function test_WhenAdminUpdatesPpmHash() public {
        vm.prank(admin);
        token.setPpmHash("ipfs://Qm_new_ppm");
        assertEq(token.ppmHash(), "ipfs://Qm_new_ppm");
    }

    function test_WhenAdminUpdatesOperatingAgreementHash() public {
        vm.prank(admin);
        token.setOperatingAgreementHash("ipfs://Qm_new_oa");
        assertEq(token.operatingAgreementHash(), "ipfs://Qm_new_oa");
    }
}
