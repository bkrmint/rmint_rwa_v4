// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import {Test} from "forge-std/Test.sol";
import {IdentityRegistry} from "../src/IdentityRegistry.sol";
import {IIdentityRegistry} from "../src/interfaces/IIdentityRegistry.sol";

abstract contract IdentityRegistryTestBase is Test {
    IdentityRegistry public registry;

    address admin = makeAddr("admin");
    address registrar = makeAddr("registrar");
    address alice = makeAddr("alice");
    address bob = makeAddr("bob");

    uint16 constant US = 840;
    uint16 constant UK = 826;
    bytes32 constant KYC_HASH = keccak256("alice-kyc-doc-hash");

    function setUp() public virtual {
        vm.prank(admin);
        registry = new IdentityRegistry(admin, registrar);
    }
}

contract IdentityRegistry_Register is IdentityRegistryTestBase {
    function test_WhenRegistrarRegisters() public {
        vm.prank(registrar);
        registry.registerIdentity(alice, US, KYC_HASH);

        assertTrue(registry.isVerified(alice));
        assertEq(registry.getCountryCode(alice), US);
        assertEq(registry.verifiedCount(), 1);
    }

    function test_WhenRegistered_EmitsEvent() public {
        vm.expectEmit(true, true, false, true);
        emit IIdentityRegistry.IdentityRegistered(alice, US, KYC_HASH);

        vm.prank(registrar);
        registry.registerIdentity(alice, US, KYC_HASH);
    }

    function test_RevertWhen_CallerNotRegistrar() public {
        vm.prank(alice);
        vm.expectRevert();
        registry.registerIdentity(alice, US, KYC_HASH);
    }

    function test_RevertWhen_ZeroAddress() public {
        vm.prank(registrar);
        vm.expectRevert(IIdentityRegistry.ZeroAddress.selector);
        registry.registerIdentity(address(0), US, KYC_HASH);
    }

    function test_RevertWhen_AlreadyRegistered() public {
        vm.prank(registrar);
        registry.registerIdentity(alice, US, KYC_HASH);

        vm.prank(registrar);
        vm.expectRevert(abi.encodeWithSelector(IIdentityRegistry.AlreadyRegistered.selector, alice));
        registry.registerIdentity(alice, US, KYC_HASH);
    }
}

contract IdentityRegistry_Remove is IdentityRegistryTestBase {
    function test_WhenRegistrarRemoves() public {
        vm.prank(registrar);
        registry.registerIdentity(alice, US, KYC_HASH);

        vm.prank(registrar);
        registry.removeIdentity(alice);

        assertFalse(registry.isVerified(alice));
        assertEq(registry.verifiedCount(), 0);
    }

    function test_RevertWhen_NotRegistered() public {
        vm.prank(registrar);
        vm.expectRevert(abi.encodeWithSelector(IIdentityRegistry.NotRegistered.selector, alice));
        registry.removeIdentity(alice);
    }
}

contract IdentityRegistry_Update is IdentityRegistryTestBase {
    function test_WhenRegistrarUpdates() public {
        vm.prank(registrar);
        registry.registerIdentity(alice, US, KYC_HASH);

        bytes32 newHash = keccak256("alice-kyc-updated");
        vm.prank(registrar);
        registry.updateIdentity(alice, UK, newHash);

        assertEq(registry.getCountryCode(alice), UK);
    }

    function test_RevertWhen_UpdatingUnregistered() public {
        vm.prank(registrar);
        vm.expectRevert(abi.encodeWithSelector(IIdentityRegistry.NotRegistered.selector, alice));
        registry.updateIdentity(alice, UK, KYC_HASH);
    }
}

contract IdentityRegistry_Views is IdentityRegistryTestBase {
    function test_WhenUnknownWallet_ReturnsFalse() public view {
        assertFalse(registry.isVerified(bob));
    }

    function test_WhenMultipleRegistered_CountsCorrect() public {
        vm.startPrank(registrar);
        registry.registerIdentity(alice, US, KYC_HASH);
        registry.registerIdentity(bob, UK, keccak256("bob-kyc"));
        vm.stopPrank();

        assertEq(registry.verifiedCount(), 2);
        assertTrue(registry.isVerified(alice));
        assertTrue(registry.isVerified(bob));
        assertEq(registry.getCountryCode(alice), US);
        assertEq(registry.getCountryCode(bob), UK);
    }

    function test_WhenGetIdentity_ReturnsFullStruct() public {
        vm.prank(registrar);
        registry.registerIdentity(alice, US, KYC_HASH);

        IIdentityRegistry.Identity memory id = registry.getIdentity(alice);
        assertTrue(id.verified);
        assertEq(id.countryCode, US);
        assertEq(id.kycHash, KYC_HASH);
        assertGt(id.registeredAt, 0);
    }
}
