// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import {Test} from "forge-std/Test.sol";
import {TokenSale} from "../src/TokenSale.sol";
import {ChefVesting} from "../src/ChefVesting.sol";
import {RevenueDistributor} from "../src/RevenueDistributor.sol";
import {RMOTToken} from "../src/RMOTToken.sol";
import {IdentityRegistry} from "../src/IdentityRegistry.sol";
import {ComplianceModule} from "../src/ComplianceModule.sol";
import {MockUSDC} from "../src/mocks/MockUSDC.sol";

/// @dev Shared test fixture for all fuzz tests
abstract contract FuzzTestBase is Test {
    RMOTToken public token;
    IdentityRegistry public registry;
    ComplianceModule public compliance;
    MockUSDC public usdc;

    address admin = makeAddr("admin");
    address registrar = makeAddr("registrar");
    address complianceOfficer = makeAddr("complianceOfficer");
    address spv = makeAddr("spv");
    address treasury = makeAddr("treasury");
    address investor = makeAddr("investor");
    address chef = makeAddr("chef");

    uint16 constant US = 840;
    uint256 constant TOTAL_SUPPLY = 1_000_000e18;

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
        usdc = new MockUSDC();
        token.mint(admin, TOTAL_SUPPLY);
        vm.stopPrank();

        vm.startPrank(registrar);
        registry.registerIdentity(admin, US, keccak256("admin-kyc"));
        registry.registerIdentity(treasury, US, keccak256("treasury-kyc"));
        registry.registerIdentity(investor, US, keccak256("investor-kyc"));
        registry.registerIdentity(chef, US, keccak256("chef-kyc"));
        vm.stopPrank();
    }
}

// ============================================================================
// TokenSale Fuzz Tests
// ============================================================================

contract TokenSale_Fuzz is FuzzTestBase {
    TokenSale public sale;

    uint256 constant PRICE = 1_000_000; // $1.00 per token
    uint256 constant SOFT_CAP = 50_000e6;
    uint256 constant HARD_CAP = 300_000e6;
    uint256 constant MIN_PURCHASE = 100e6;
    uint256 constant MAX_PURCHASE = 100_000e6;
    uint256 constant SALE_ALLOCATION = 300_000e18;

    function setUp() public override {
        super.setUp();

        vm.startPrank(admin);
        uint256 start = block.timestamp;
        uint256 end = start + 30 days;

        sale = new TokenSale(
            admin, address(usdc), address(token), address(registry), treasury,
            PRICE, SOFT_CAP, HARD_CAP, MIN_PURCHASE, MAX_PURCHASE,
            start, end, 365 days
        );
        vm.stopPrank();

        vm.prank(registrar);
        registry.registerIdentity(address(sale), US, keccak256("sale-kyc"));

        vm.prank(admin);
        token.mint(address(sale), SALE_ALLOCATION);
    }

    /// @dev Any valid USDC amount within [minPurchase, maxPurchase] should produce
    ///      the correct number of RMOT tokens: tokenAmount = usdcAmount * 1e18 / price
    function testFuzz_PurchaseAnyValidAmount(uint256 usdcAmount) public {
        usdcAmount = bound(usdcAmount, MIN_PURCHASE, MAX_PURCHASE);

        usdc.mint(investor, usdcAmount);
        vm.startPrank(investor);
        usdc.approve(address(sale), usdcAmount);
        sale.purchase(usdcAmount);
        vm.stopPrank();

        uint256 expectedTokens = (usdcAmount * 1e18) / PRICE;
        assertEq(token.balanceOf(investor), expectedTokens, "Token amount mismatch");
        assertEq(sale.totalRaised(), usdcAmount, "totalRaised mismatch");
        assertEq(sale.contributions(investor), usdcAmount, "contributions mismatch");
    }

    /// @dev Token price conversion should never lose more than 1 wei of precision
    function testFuzz_PriceMathPrecision(uint256 usdcAmount) public view {
        usdcAmount = bound(usdcAmount, 1, type(uint128).max);
        uint256 tokenAmount = sale.calculateTokenAmount(usdcAmount);

        // Reverse: USDC we'd need = tokenAmount * price / 1e18
        uint256 reconstructed = (tokenAmount * PRICE) / 1e18;
        // Rounding error should be at most 1 USDC unit
        assertLe(usdcAmount - reconstructed, 1, "Rounding exceeds 1 unit");
    }

    /// @dev Amounts below minPurchase must always revert
    function testFuzz_RevertWhen_BelowMin(uint256 usdcAmount) public {
        usdcAmount = bound(usdcAmount, 1, MIN_PURCHASE - 1);
        usdc.mint(investor, usdcAmount);

        vm.startPrank(investor);
        usdc.approve(address(sale), usdcAmount);
        vm.expectRevert(abi.encodeWithSelector(TokenSale.BelowMinPurchase.selector, usdcAmount, MIN_PURCHASE));
        sale.purchase(usdcAmount);
        vm.stopPrank();
    }
}

// ============================================================================
// ChefVesting Fuzz Tests
// ============================================================================

contract ChefVesting_Fuzz is FuzzTestBase {
    ChefVesting public vesting;

    uint256 constant CLIFF = 180 days;
    uint256 constant VEST_DURATION = 1080 days;
    uint256 constant VEST_AMOUNT = 100_000e18;

    function setUp() public override {
        super.setUp();

        vm.prank(admin);
        vesting = new ChefVesting(admin, address(token), treasury);

        vm.prank(registrar);
        registry.registerIdentity(address(vesting), US, keccak256("vesting-kyc"));

        vm.startPrank(admin);
        token.approve(address(vesting), VEST_AMOUNT);
        vesting.createSchedule(chef, VEST_AMOUNT, CLIFF, VEST_DURATION);
        vm.stopPrank();
    }

    /// @dev Vested amount must be monotonically non-decreasing over time
    function testFuzz_VestedAmountMonotonic(uint256 t1, uint256 t2) public {
        t1 = bound(t1, 0, VEST_DURATION + 365 days);
        t2 = bound(t2, t1, VEST_DURATION + 365 days);

        uint256 start = block.timestamp;

        vm.warp(start + t1);
        uint256 vested1 = vesting.vestedAmount(chef);

        vm.warp(start + t2);
        uint256 vested2 = vesting.vestedAmount(chef);

        assertGe(vested2, vested1, "Vesting went backwards");
    }

    /// @dev Vested amount should never exceed totalAmount
    function testFuzz_VestedNeverExceedsTotal(uint256 t) public {
        t = bound(t, 0, VEST_DURATION * 3);
        vm.warp(block.timestamp + t);

        uint256 vested = vesting.vestedAmount(chef);
        assertLe(vested, VEST_AMOUNT, "Vested exceeds total");
    }

    /// @dev Before cliff, vested must be 0. At/after cliff, vested > 0
    function testFuzz_CliffBoundary(uint256 offset) public {
        offset = bound(offset, 0, CLIFF - 1);
        uint256 start = block.timestamp;

        vm.warp(start + offset);
        assertEq(vesting.vestedAmount(chef), 0, "Should be 0 before cliff");
    }

    /// @dev At exactly vestEnd, vested should equal totalAmount
    function testFuzz_FullVestAtEnd(uint256 extra) public {
        extra = bound(extra, 0, 365 days);
        vm.warp(block.timestamp + VEST_DURATION + extra);

        assertEq(vesting.vestedAmount(chef), VEST_AMOUNT, "Should be fully vested");
    }

    /// @dev Linear vesting proportionality: at time t in [cliff, vestEnd],
    ///      vested ~= totalAmount * t / vestDuration (within 1 token rounding)
    function testFuzz_LinearProportionality(uint256 t) public {
        t = bound(t, CLIFF, VEST_DURATION);
        uint256 start = block.timestamp;
        vm.warp(start + t);

        uint256 vested = vesting.vestedAmount(chef);
        uint256 expected = (VEST_AMOUNT * t) / VEST_DURATION;

        assertApproxEqAbs(vested, expected, 1, "Linear proportion mismatch");
    }
}

// ============================================================================
// RevenueDistributor Fuzz Tests
// ============================================================================

contract RevenueDistributor_Fuzz is FuzzTestBase {
    RevenueDistributor public distributor;

    function setUp() public override {
        super.setUp();

        vm.prank(admin);
        distributor = new RevenueDistributor(admin, address(usdc), address(token));
    }

    /// @dev For any valid (reward, shares1, shares2), the sum of individual claims
    ///      must not exceed the total reward due to rounding.
    function testFuzz_ClaimsNeverExceedReward(
        uint256 reward,
        uint256 shares1,
        uint256 shares2
    ) public {
        reward = bound(reward, 1e6, 10_000_000e6);  // $1 to $10M
        shares1 = bound(shares1, 1e18, 500_000e18);
        shares2 = bound(shares2, 1e18, 500_000e18);

        usdc.mint(admin, reward);

        address holder1 = makeAddr("h1");
        address holder2 = makeAddr("h2");

        address[] memory holders = new address[](2);
        holders[0] = holder1;
        holders[1] = holder2;
        uint256[] memory shares = new uint256[](2);
        shares[0] = shares1;
        shares[1] = shares2;

        vm.startPrank(admin);
        usdc.approve(address(distributor), reward);
        distributor.createEpoch(reward);
        distributor.registerShares(0, holders, shares);
        distributor.finalizeEpoch(0);
        vm.stopPrank();

        vm.prank(holder1);
        distributor.claim(0);
        vm.prank(holder2);
        distributor.claim(0);

        uint256 totalClaimed = usdc.balanceOf(holder1) + usdc.balanceOf(holder2);
        assertLe(totalClaimed, reward, "Claims exceeded reward pool");
    }

    /// @dev Pro-rata math: reward for holder = totalReward * holderShares / totalShares
    ///      This should match calculateReward()
    function testFuzz_CalculateRewardConsistency(
        uint256 reward,
        uint256 holderShares,
        uint256 totalShares
    ) public {
        reward = bound(reward, 1e6, 10_000_000e6);
        totalShares = bound(totalShares, 1e18, 1_000_000e18);
        holderShares = bound(holderShares, 1e18, totalShares);

        usdc.mint(admin, reward);

        address holder = makeAddr("fuzzHolder");
        // Fill remaining shares so totalShares is accurate
        uint256 remaining = totalShares - holderShares;

        address[] memory holders;
        uint256[] memory shares;

        if (remaining > 0) {
            address filler = makeAddr("filler");
            holders = new address[](2);
            holders[0] = holder;
            holders[1] = filler;
            shares = new uint256[](2);
            shares[0] = holderShares;
            shares[1] = remaining;
        } else {
            holders = new address[](1);
            holders[0] = holder;
            shares = new uint256[](1);
            shares[0] = holderShares;
        }

        vm.startPrank(admin);
        usdc.approve(address(distributor), reward);
        distributor.createEpoch(reward);
        distributor.registerShares(0, holders, shares);
        distributor.finalizeEpoch(0);
        vm.stopPrank();

        uint256 calculated = distributor.calculateReward(0, holder);
        uint256 expected = (reward * holderShares) / totalShares;
        assertEq(calculated, expected, "calculateReward inconsistent");
    }
}
