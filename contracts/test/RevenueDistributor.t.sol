// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import {Test} from "forge-std/Test.sol";
import {RevenueDistributor} from "../src/RevenueDistributor.sol";
import {MockUSDC} from "../src/mocks/MockUSDC.sol";
import {RMOTToken} from "../src/RMOTToken.sol";
import {IdentityRegistry} from "../src/IdentityRegistry.sol";
import {ComplianceModule} from "../src/ComplianceModule.sol";

abstract contract RevenueDistributorTestBase is Test {
    RevenueDistributor public distributor;
    MockUSDC public usdc;
    RMOTToken public token;
    IdentityRegistry public registry;
    ComplianceModule public compliance;

    address admin = makeAddr("admin");
    address registrar = makeAddr("registrar");
    address complianceOfficer = makeAddr("complianceOfficer");
    address spv = makeAddr("spv");
    address treasury = makeAddr("treasury");
    address holder1 = makeAddr("holder1");
    address holder2 = makeAddr("holder2");
    address holder3 = makeAddr("holder3");

    uint16 constant US = 840;

    function setUp() public virtual {
        vm.startPrank(admin);

        usdc = new MockUSDC();
        registry = new IdentityRegistry(admin, registrar);
        compliance = new ComplianceModule(admin, complianceOfficer, address(registry), address(0));
        token = new RMOTToken(
            "Test Token", "RMOT-T", admin, spv,
            address(registry), address(compliance),
            "ipfs://ppm", "ipfs://oa"
        );
        compliance.setToken(address(token));

        distributor = new RevenueDistributor(admin, address(usdc), address(token));

        usdc.mint(admin, 1_000_000e6);

        vm.stopPrank();
    }

    function _createAndFinalizeEpoch(
        uint256 reward,
        address[] memory holders,
        uint256[] memory shares
    ) internal returns (uint256 epochId) {
        vm.startPrank(admin);
        usdc.approve(address(distributor), reward);
        distributor.createEpoch(reward);
        epochId = distributor.epochCount() - 1;
        distributor.registerShares(epochId, holders, shares);
        distributor.finalizeEpoch(epochId);
        vm.stopPrank();
    }
}

contract RevenueDistributor_CreateEpoch is RevenueDistributorTestBase {
    function test_WhenAdminCreatesEpoch() public {
        vm.startPrank(admin);
        usdc.approve(address(distributor), 10_000e6);
        distributor.createEpoch(10_000e6);
        vm.stopPrank();

        assertEq(distributor.epochCount(), 1);
        (uint256 totalReward, uint256 totalShares, uint256 claimedReward, uint64 createdAt, bool finalized) =
            distributor.epochs(0);
        assertEq(totalReward, 10_000e6);
        assertEq(totalShares, 0);
        assertEq(claimedReward, 0);
        assertGt(createdAt, 0);
        assertFalse(finalized);
    }

    function test_RevertWhen_ZeroReward() public {
        vm.prank(admin);
        vm.expectRevert(RevenueDistributor.ZeroReward.selector);
        distributor.createEpoch(0);
    }
}

contract RevenueDistributor_RegisterShares is RevenueDistributorTestBase {
    function test_WhenSharesRegistered() public {
        vm.startPrank(admin);
        usdc.approve(address(distributor), 10_000e6);
        distributor.createEpoch(10_000e6);

        address[] memory holders = new address[](2);
        holders[0] = holder1;
        holders[1] = holder2;
        uint256[] memory shares = new uint256[](2);
        shares[0] = 600_000e18;
        shares[1] = 400_000e18;

        distributor.registerShares(0, holders, shares);
        vm.stopPrank();

        assertEq(distributor.epochShares(0, holder1), 600_000e18);
        assertEq(distributor.epochShares(0, holder2), 400_000e18);
    }

    function test_RevertWhen_EpochAlreadyFinalized() public {
        address[] memory holders = new address[](1);
        holders[0] = holder1;
        uint256[] memory shares = new uint256[](1);
        shares[0] = 1_000_000e18;

        _createAndFinalizeEpoch(10_000e6, holders, shares);

        address[] memory moreHolders = new address[](1);
        moreHolders[0] = holder2;
        uint256[] memory moreShares = new uint256[](1);
        moreShares[0] = 500_000e18;

        vm.prank(admin);
        vm.expectRevert(abi.encodeWithSelector(RevenueDistributor.EpochAlreadyFinalized.selector, 0));
        distributor.registerShares(0, moreHolders, moreShares);
    }
}

contract RevenueDistributor_Claim is RevenueDistributorTestBase {
    function test_WhenProRataClaim() public {
        address[] memory holders = new address[](2);
        holders[0] = holder1;
        holders[1] = holder2;
        uint256[] memory shares = new uint256[](2);
        shares[0] = 600_000e18;
        shares[1] = 400_000e18;

        _createAndFinalizeEpoch(10_000e6, holders, shares);

        vm.prank(holder1);
        distributor.claim(0);
        assertEq(usdc.balanceOf(holder1), 6_000e6);

        vm.prank(holder2);
        distributor.claim(0);
        assertEq(usdc.balanceOf(holder2), 4_000e6);
    }

    function test_RevertWhen_EpochNotFinalized() public {
        vm.startPrank(admin);
        usdc.approve(address(distributor), 10_000e6);
        distributor.createEpoch(10_000e6);
        vm.stopPrank();

        vm.prank(holder1);
        vm.expectRevert(abi.encodeWithSelector(RevenueDistributor.EpochNotFinalized.selector, 0));
        distributor.claim(0);
    }

    function test_RevertWhen_AlreadyClaimed() public {
        address[] memory holders = new address[](1);
        holders[0] = holder1;
        uint256[] memory shares = new uint256[](1);
        shares[0] = 1_000_000e18;

        _createAndFinalizeEpoch(10_000e6, holders, shares);

        vm.prank(holder1);
        distributor.claim(0);

        vm.prank(holder1);
        vm.expectRevert(abi.encodeWithSelector(RevenueDistributor.AlreadyClaimed.selector, 0, holder1));
        distributor.claim(0);
    }

    function test_RevertWhen_NoShares() public {
        address[] memory holders = new address[](1);
        holders[0] = holder1;
        uint256[] memory shares = new uint256[](1);
        shares[0] = 1_000_000e18;

        _createAndFinalizeEpoch(10_000e6, holders, shares);

        vm.prank(holder2);
        vm.expectRevert(abi.encodeWithSelector(RevenueDistributor.NoShares.selector, 0, holder2));
        distributor.claim(0);
    }
}

contract RevenueDistributor_MultiScenario is RevenueDistributorTestBase {
    function test_WhenMultipleEpochs() public {
        address[] memory holders = new address[](1);
        holders[0] = holder1;
        uint256[] memory shares = new uint256[](1);
        shares[0] = 1_000_000e18;

        _createAndFinalizeEpoch(5_000e6, holders, shares);
        _createAndFinalizeEpoch(10_000e6, holders, shares);

        vm.startPrank(holder1);
        distributor.claim(0);
        distributor.claim(1);
        vm.stopPrank();

        assertEq(usdc.balanceOf(holder1), 15_000e6);
    }

    function test_WhenThreeWaySplit() public {
        address[] memory holders = new address[](3);
        holders[0] = holder1;
        holders[1] = holder2;
        holders[2] = holder3;
        uint256[] memory shares = new uint256[](3);
        shares[0] = 300_000e18;
        shares[1] = 300_000e18;
        shares[2] = 400_000e18;

        _createAndFinalizeEpoch(100_000e6, holders, shares);

        vm.prank(holder1);
        distributor.claim(0);
        vm.prank(holder2);
        distributor.claim(0);
        vm.prank(holder3);
        distributor.claim(0);

        assertEq(usdc.balanceOf(holder1), 30_000e6);
        assertEq(usdc.balanceOf(holder2), 30_000e6);
        assertEq(usdc.balanceOf(holder3), 40_000e6);
    }
}

contract RevenueDistributor_Views is RevenueDistributorTestBase {
    function test_WhenCalculateReward() public {
        address[] memory holders = new address[](2);
        holders[0] = holder1;
        holders[1] = holder2;
        uint256[] memory shares = new uint256[](2);
        shares[0] = 300_000e18;
        shares[1] = 700_000e18;

        _createAndFinalizeEpoch(10_000e6, holders, shares);

        assertEq(distributor.calculateReward(0, holder1), 3_000e6);
        assertEq(distributor.calculateReward(0, holder2), 7_000e6);
        assertEq(distributor.calculateReward(0, holder3), 0);
    }
}
