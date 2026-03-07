// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import {Test} from "forge-std/Test.sol";
import {TokenSale} from "../src/TokenSale.sol";
import {RMOTToken} from "../src/RMOTToken.sol";
import {IdentityRegistry} from "../src/IdentityRegistry.sol";
import {ComplianceModule} from "../src/ComplianceModule.sol";
import {MockUSDC} from "../src/mocks/MockUSDC.sol";

abstract contract TokenSaleTestBase is Test {
    TokenSale public sale;
    RMOTToken public token;
    IdentityRegistry public registry;
    ComplianceModule public compliance;
    MockUSDC public usdc;

    address admin = makeAddr("admin");
    address registrar = makeAddr("registrar");
    address complianceOfficer = makeAddr("complianceOfficer");
    address spv = makeAddr("spv");
    address treasury = makeAddr("treasury");
    address investor1 = makeAddr("investor1");
    address investor2 = makeAddr("investor2");

    uint16 constant US = 840;
    uint256 constant TOTAL_SUPPLY = 1_000_000e18;
    uint256 constant SALE_ALLOCATION = 300_000e18;
    uint256 constant PRICE = 1_000_000; // $1.00 USDC per token (6 decimals)
    uint256 constant SOFT_CAP = 50_000e6;
    uint256 constant HARD_CAP = 300_000e6;
    uint256 constant MIN_PURCHASE = 100e6;
    uint256 constant MAX_PURCHASE = 100_000e6;
    uint256 constant LOCKUP = 365 days;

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

        uint256 start = block.timestamp;
        uint256 end = start + 30 days;

        sale = new TokenSale(
            admin,
            address(usdc),
            address(token),
            address(registry),
            treasury,
            PRICE,
            SOFT_CAP,
            HARD_CAP,
            MIN_PURCHASE,
            MAX_PURCHASE,
            start,
            end,
            LOCKUP
        );

        token.mint(address(sale), SALE_ALLOCATION);

        vm.stopPrank();

        vm.startPrank(registrar);
        registry.registerIdentity(treasury, US, keccak256("treasury-kyc"));
        registry.registerIdentity(investor1, US, keccak256("inv1-kyc"));
        registry.registerIdentity(investor2, US, keccak256("inv2-kyc"));
        registry.registerIdentity(address(sale), US, keccak256("sale-kyc"));
        vm.stopPrank();

        usdc.mint(investor1, 200_000e6);
        usdc.mint(investor2, 200_000e6);
    }
}

contract TokenSale_Purchase is TokenSaleTestBase {
    function test_WhenValidPurchase() public {
        uint256 usdcAmount = 1_000e6;

        vm.startPrank(investor1);
        usdc.approve(address(sale), usdcAmount);
        sale.purchase(usdcAmount);
        vm.stopPrank();

        uint256 expectedTokens = (usdcAmount * 1e18) / PRICE;
        assertEq(token.balanceOf(investor1), expectedTokens);
        assertEq(sale.totalRaised(), usdcAmount);
        assertEq(sale.contributions(investor1), usdcAmount);
    }

    function test_WhenMultiplePurchases() public {
        vm.startPrank(investor1);
        usdc.approve(address(sale), 10_000e6);
        sale.purchase(5_000e6);
        sale.purchase(5_000e6);
        vm.stopPrank();

        assertEq(sale.contributions(investor1), 10_000e6);
        assertEq(sale.totalRaised(), 10_000e6);
    }

    function test_RevertWhen_NotKycVerified() public {
        address unverified = makeAddr("unverified");
        usdc.mint(unverified, 10_000e6);

        vm.startPrank(unverified);
        usdc.approve(address(sale), 1_000e6);
        vm.expectRevert(abi.encodeWithSelector(TokenSale.NotKycVerified.selector, unverified));
        sale.purchase(1_000e6);
        vm.stopPrank();
    }

    function test_RevertWhen_BelowMinPurchase() public {
        vm.startPrank(investor1);
        usdc.approve(address(sale), 50e6);
        vm.expectRevert(abi.encodeWithSelector(TokenSale.BelowMinPurchase.selector, 50e6, MIN_PURCHASE));
        sale.purchase(50e6);
        vm.stopPrank();
    }

    function test_RevertWhen_ExceedsMaxPerInvestor() public {
        vm.startPrank(investor1);
        usdc.approve(address(sale), MAX_PURCHASE + 1e6);
        sale.purchase(MAX_PURCHASE);

        vm.expectRevert(abi.encodeWithSelector(TokenSale.ExceedsMaxPurchase.selector, MAX_PURCHASE + 1_000e6, MAX_PURCHASE));
        sale.purchase(1_000e6);
        vm.stopPrank();
    }

    function test_RevertWhen_ExceedsHardCap() public {
        vm.startPrank(investor1);
        usdc.approve(address(sale), MAX_PURCHASE);
        sale.purchase(MAX_PURCHASE);
        vm.stopPrank();

        vm.startPrank(investor2);
        usdc.approve(address(sale), MAX_PURCHASE);
        sale.purchase(MAX_PURCHASE);
        vm.stopPrank();

        address investor3 = makeAddr("investor3");
        vm.prank(registrar);
        registry.registerIdentity(investor3, US, keccak256("inv3-kyc"));
        usdc.mint(investor3, MAX_PURCHASE);

        vm.startPrank(investor3);
        usdc.approve(address(sale), MAX_PURCHASE);
        sale.purchase(MAX_PURCHASE); // exactly hits cap
        vm.stopPrank();

        assertEq(sale.totalRaised(), HARD_CAP);

        address investor4 = makeAddr("investor4");
        vm.prank(registrar);
        registry.registerIdentity(investor4, US, keccak256("inv4-kyc"));
        usdc.mint(investor4, 10_000e6);

        vm.startPrank(investor4);
        usdc.approve(address(sale), 1_000e6);
        vm.expectRevert(abi.encodeWithSelector(TokenSale.ExceedsHardCap.selector, HARD_CAP + 1_000e6, HARD_CAP));
        sale.purchase(1_000e6);
        vm.stopPrank();
    }

    function test_RevertWhen_SaleNotStarted() public {
        vm.prank(admin);
        TokenSale futureSale = new TokenSale(
            admin, address(usdc), address(token), address(registry), treasury,
            PRICE, SOFT_CAP, HARD_CAP, MIN_PURCHASE, MAX_PURCHASE,
            block.timestamp + 1 days, block.timestamp + 31 days, LOCKUP
        );

        vm.startPrank(investor1);
        usdc.approve(address(futureSale), 1_000e6);
        vm.expectRevert(TokenSale.SaleNotActive.selector);
        futureSale.purchase(1_000e6);
        vm.stopPrank();
    }

    function test_RevertWhen_SaleEnded() public {
        vm.warp(block.timestamp + 31 days);

        vm.startPrank(investor1);
        usdc.approve(address(sale), 1_000e6);
        vm.expectRevert(TokenSale.SaleNotActive.selector);
        sale.purchase(1_000e6);
        vm.stopPrank();
    }

    function test_RevertWhen_ZeroAmount() public {
        vm.startPrank(investor1);
        vm.expectRevert(TokenSale.ZeroAmount.selector);
        sale.purchase(0);
        vm.stopPrank();
    }
}

contract TokenSale_Finalize is TokenSaleTestBase {
    function test_GivenSoftCapReached_WhenFinalized() public {
        vm.startPrank(investor1);
        usdc.approve(address(sale), 60_000e6);
        sale.purchase(60_000e6);
        vm.stopPrank();

        uint256 treasuryUsdcBefore = usdc.balanceOf(treasury);

        vm.prank(admin);
        sale.finalize();

        assertTrue(sale.finalized());
        assertFalse(sale.refundsEnabled());
        assertEq(usdc.balanceOf(treasury), treasuryUsdcBefore + 60_000e6);
    }

    function test_GivenSoftCapNotReached_WhenFinalized_RefundsEnabled() public {
        vm.startPrank(investor1);
        usdc.approve(address(sale), 10_000e6);
        sale.purchase(10_000e6);
        vm.stopPrank();

        vm.prank(admin);
        sale.finalize();

        assertTrue(sale.finalized());
        assertTrue(sale.refundsEnabled());
    }

    function test_RevertWhen_AlreadyFinalized() public {
        vm.prank(admin);
        sale.finalize();

        vm.prank(admin);
        vm.expectRevert(TokenSale.SaleAlreadyFinalized.selector);
        sale.finalize();
    }
}

contract TokenSale_Refund is TokenSaleTestBase {
    function test_GivenRefundsEnabled_WhenClaimed() public {
        vm.startPrank(investor1);
        usdc.approve(address(sale), 10_000e6);
        sale.purchase(10_000e6);
        vm.stopPrank();

        vm.prank(admin);
        sale.finalize();

        uint256 balanceBefore = usdc.balanceOf(investor1);

        vm.prank(investor1);
        sale.claimRefund();

        assertEq(usdc.balanceOf(investor1), balanceBefore + 10_000e6);
        assertEq(sale.contributions(investor1), 0);
    }

    function test_RevertWhen_RefundsNotEnabled() public {
        vm.prank(investor1);
        vm.expectRevert(TokenSale.RefundsNotEnabled.selector);
        sale.claimRefund();
    }

    function test_RevertWhen_NothingToRefund() public {
        vm.startPrank(investor1);
        usdc.approve(address(sale), 10_000e6);
        sale.purchase(10_000e6);
        vm.stopPrank();

        vm.prank(admin);
        sale.finalize();

        vm.prank(investor2);
        vm.expectRevert(TokenSale.NothingToRefund.selector);
        sale.claimRefund();
    }
}

contract TokenSale_Views is TokenSaleTestBase {
    function test_WhenCalculateTokenAmount() public view {
        uint256 tokens = sale.calculateTokenAmount(1_000e6);
        assertEq(tokens, 1_000e18);
    }

    function test_WhenRemainingAllocation() public {
        assertEq(sale.remainingAllocation(), HARD_CAP);

        vm.startPrank(investor1);
        usdc.approve(address(sale), 10_000e6);
        sale.purchase(10_000e6);
        vm.stopPrank();

        assertEq(sale.remainingAllocation(), HARD_CAP - 10_000e6);
    }
}
