// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import {Test} from "forge-std/Test.sol";
import {ChefVesting} from "../src/ChefVesting.sol";
import {RMOTToken} from "../src/RMOTToken.sol";
import {IdentityRegistry} from "../src/IdentityRegistry.sol";
import {ComplianceModule} from "../src/ComplianceModule.sol";

abstract contract ChefVestingTestBase is Test {
    ChefVesting public vesting;
    RMOTToken public token;
    IdentityRegistry public registry;
    ComplianceModule public compliance;

    address admin = makeAddr("admin");
    address registrar = makeAddr("registrar");
    address complianceOfficer = makeAddr("complianceOfficer");
    address spv = makeAddr("spv");
    address treasury = makeAddr("treasury");
    address chef1 = makeAddr("chef1");
    address chef2 = makeAddr("chef2");

    uint16 constant US = 840;
    uint256 constant TOTAL_SUPPLY = 1_000_000e18;
    uint256 constant CHEF_ALLOCATION = 300_000e18;
    uint256 constant CLIFF = 180 days;
    uint256 constant VEST_DURATION = 1080 days;

    function setUp() public virtual {
        vm.startPrank(admin);

        registry = new IdentityRegistry(admin, registrar);
        compliance = new ComplianceModule(admin, complianceOfficer, address(registry), address(0));
        token = new RMOTToken(
            "Test Token", "RMOT-T", admin, spv,
            address(registry), address(compliance),
            "ipfs://ppm", "ipfs://oa"
        );
        compliance.setToken(address(token));

        vesting = new ChefVesting(admin, address(token), treasury);

        token.mint(admin, TOTAL_SUPPLY);

        vm.stopPrank();

        vm.startPrank(registrar);
        registry.registerIdentity(admin, US, keccak256("admin-kyc"));
        registry.registerIdentity(treasury, US, keccak256("treasury-kyc"));
        registry.registerIdentity(chef1, US, keccak256("chef1-kyc"));
        registry.registerIdentity(chef2, US, keccak256("chef2-kyc"));
        registry.registerIdentity(address(vesting), US, keccak256("vesting-kyc"));
        vm.stopPrank();
    }

    function _createScheduleForChef1(uint256 amount) internal {
        vm.startPrank(admin);
        token.approve(address(vesting), amount);
        vesting.createSchedule(chef1, amount, CLIFF, VEST_DURATION);
        vm.stopPrank();
    }
}

contract ChefVesting_CreateSchedule is ChefVestingTestBase {
    function test_WhenAdminCreatesSchedule() public {
        _createScheduleForChef1(100_000e18);

        (uint256 totalAmount, uint256 claimed, uint64 startTime, uint64 cliffEnd, uint64 vestEnd, bool revoked) =
            vesting.schedules(chef1);

        assertEq(totalAmount, 100_000e18);
        assertEq(claimed, 0);
        assertGt(startTime, 0);
        assertEq(cliffEnd, startTime + uint64(CLIFF));
        assertEq(vestEnd, startTime + uint64(VEST_DURATION));
        assertFalse(revoked);
        assertEq(vesting.beneficiaryCount(), 1);
        assertEq(token.balanceOf(address(vesting)), 100_000e18);
    }

    function test_RevertWhen_DuplicateSchedule() public {
        _createScheduleForChef1(100_000e18);

        vm.startPrank(admin);
        token.approve(address(vesting), 50_000e18);
        vm.expectRevert(abi.encodeWithSelector(ChefVesting.ScheduleAlreadyExists.selector, chef1));
        vesting.createSchedule(chef1, 50_000e18, CLIFF, VEST_DURATION);
        vm.stopPrank();
    }

    function test_RevertWhen_ZeroAmount() public {
        vm.prank(admin);
        vm.expectRevert(ChefVesting.ZeroAmount.selector);
        vesting.createSchedule(chef1, 0, CLIFF, VEST_DURATION);
    }

    function test_RevertWhen_CliffExceedsVest() public {
        vm.startPrank(admin);
        token.approve(address(vesting), 100_000e18);
        vm.expectRevert(ChefVesting.InvalidSchedule.selector);
        vesting.createSchedule(chef1, 100_000e18, VEST_DURATION + 1, VEST_DURATION);
        vm.stopPrank();
    }
}

contract ChefVesting_Claim is ChefVestingTestBase {
    function test_RevertWhen_BeforeCliff() public {
        _createScheduleForChef1(100_000e18);

        vm.warp(block.timestamp + CLIFF - 1);

        vm.prank(chef1);
        vm.expectRevert();
        vesting.claim();
    }

    function test_GivenCliffReached_WhenClaim() public {
        _createScheduleForChef1(100_000e18);
        uint256 start = block.timestamp;

        vm.warp(start + CLIFF);

        uint256 expectedVested = (100_000e18 * CLIFF) / VEST_DURATION;

        vm.prank(chef1);
        vesting.claim();

        assertEq(token.balanceOf(chef1), expectedVested);
    }

    function test_GivenFullyVested_WhenClaim() public {
        _createScheduleForChef1(100_000e18);

        vm.warp(block.timestamp + VEST_DURATION);

        vm.prank(chef1);
        vesting.claim();

        assertEq(token.balanceOf(chef1), 100_000e18);
    }

    function test_WhenClaimedIncrementally() public {
        _createScheduleForChef1(100_000e18);
        uint256 start = block.timestamp;

        vm.warp(start + VEST_DURATION / 2);
        vm.prank(chef1);
        vesting.claim();

        uint256 firstClaim = token.balanceOf(chef1);
        assertApproxEqAbs(firstClaim, 50_000e18, 1e18);

        vm.warp(start + VEST_DURATION);
        vm.prank(chef1);
        vesting.claim();

        assertEq(token.balanceOf(chef1), 100_000e18);
    }

    function test_RevertWhen_NothingToClaim() public {
        _createScheduleForChef1(100_000e18);

        vm.warp(block.timestamp + VEST_DURATION);
        vm.prank(chef1);
        vesting.claim();

        vm.prank(chef1);
        vm.expectRevert(ChefVesting.NothingToClaim.selector);
        vesting.claim();
    }

    function test_RevertWhen_NoScheduleExists() public {
        vm.prank(chef2);
        vm.expectRevert(abi.encodeWithSelector(ChefVesting.NoSchedule.selector, chef2));
        vesting.claim();
    }
}

contract ChefVesting_Revoke is ChefVestingTestBase {
    function test_WhenAdminRevokes_UnvestedReturnedToTreasury() public {
        _createScheduleForChef1(100_000e18);
        uint256 start = block.timestamp;

        vm.warp(start + VEST_DURATION / 4);

        uint256 treasuryBefore = token.balanceOf(treasury);

        vm.prank(admin);
        vesting.revoke(chef1);

        (uint256 totalAmount,,,, , bool revoked) = vesting.schedules(chef1);
        assertTrue(revoked);

        uint256 expectedVested = (100_000e18 * (VEST_DURATION / 4)) / VEST_DURATION;
        assertEq(totalAmount, expectedVested);

        uint256 unvested = 100_000e18 - expectedVested;
        assertEq(token.balanceOf(treasury), treasuryBefore + unvested);
    }

    function test_GivenRevoked_RevertWhen_ChefClaims() public {
        _createScheduleForChef1(100_000e18);
        uint256 start = block.timestamp;

        vm.warp(start + VEST_DURATION / 2);

        vm.prank(admin);
        vesting.revoke(chef1);

        vm.prank(chef1);
        vm.expectRevert(abi.encodeWithSelector(ChefVesting.ScheduleRevoked.selector, chef1));
        vesting.claim();
    }
}

contract ChefVesting_Views is ChefVestingTestBase {
    function test_WhenClaimableQueried() public {
        _createScheduleForChef1(100_000e18);

        assertEq(vesting.claimable(chef1), 0);

        vm.warp(block.timestamp + CLIFF);
        uint256 expected = (100_000e18 * CLIFF) / VEST_DURATION;
        assertEq(vesting.claimable(chef1), expected);
    }

    function test_WhenVestedAmountQueried() public {
        _createScheduleForChef1(100_000e18);

        assertEq(vesting.vestedAmount(chef1), 0);

        vm.warp(block.timestamp + VEST_DURATION);
        assertEq(vesting.vestedAmount(chef1), 100_000e18);
    }
}
