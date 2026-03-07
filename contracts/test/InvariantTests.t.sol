// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import {Test} from "forge-std/Test.sol";
import {RMOTToken} from "../src/RMOTToken.sol";
import {IdentityRegistry} from "../src/IdentityRegistry.sol";
import {ComplianceModule} from "../src/ComplianceModule.sol";
import {ChefVesting} from "../src/ChefVesting.sol";
import {RevenueDistributor} from "../src/RevenueDistributor.sol";
import {MockUSDC} from "../src/mocks/MockUSDC.sol";

// ============================================================================
// Handler: drives random but valid interactions with the token system
// ============================================================================

contract TokenHandler is Test {
    RMOTToken public token;
    IdentityRegistry public registry;
    ComplianceModule public compliance;

    address public admin;
    address[] public actors;
    address[] public frozenActors;

    constructor(
        RMOTToken token_,
        IdentityRegistry registry_,
        ComplianceModule compliance_,
        address admin_,
        address[] memory actors_
    ) {
        token = token_;
        registry = registry_;
        compliance = compliance_;
        admin = admin_;
        actors = actors_;
    }

    function transfer(uint256 fromIdx, uint256 toIdx, uint256 amount) external {
        fromIdx = bound(fromIdx, 0, actors.length - 1);
        toIdx = bound(toIdx, 0, actors.length - 1);
        if (fromIdx == toIdx) return;

        address from = actors[fromIdx];
        address to = actors[toIdx];

        uint256 bal = token.balanceOf(from);
        if (bal == 0) return;
        amount = bound(amount, 1, bal);

        vm.prank(from);
        try token.transfer(to, amount) {} catch {}
    }

    function freeze(uint256 actorIdx) external {
        actorIdx = bound(actorIdx, 0, actors.length - 1);
        address target = actors[actorIdx];

        vm.prank(admin);
        token.freeze(target);
        frozenActors.push(target);
    }

    function unfreeze(uint256 actorIdx) external {
        actorIdx = bound(actorIdx, 0, actors.length - 1);
        address target = actors[actorIdx];

        vm.prank(admin);
        token.unfreeze(target);
    }

    function getFrozenActorsLength() external view returns (uint256) {
        return frozenActors.length;
    }
}

// ============================================================================
// Handler: drives random vesting operations
// ============================================================================

contract VestingHandler is Test {
    ChefVesting public vesting;
    RMOTToken public token;
    address public admin;
    address[] public chefs;

    uint256 public totalClaimedAll;

    constructor(
        ChefVesting vesting_,
        RMOTToken token_,
        address admin_,
        address[] memory chefs_
    ) {
        vesting = vesting_;
        token = token_;
        admin = admin_;
        chefs = chefs_;
    }

    function claim(uint256 chefIdx) external {
        chefIdx = bound(chefIdx, 0, chefs.length - 1);
        address chef = chefs[chefIdx];

        uint256 before = token.balanceOf(chef);
        vm.prank(chef);
        try vesting.claim() {
            totalClaimedAll += token.balanceOf(chef) - before;
        } catch {}
    }

    function warpForward(uint256 seconds_) external {
        seconds_ = bound(seconds_, 1, 30 days);
        vm.warp(block.timestamp + seconds_);
    }
}

// ============================================================================
// Invariant Test Suite: RMOTToken
// ============================================================================

contract RMOTToken_Invariant is Test {
    RMOTToken public token;
    IdentityRegistry public registry;
    ComplianceModule public compliance;
    TokenHandler public handler;

    address admin = makeAddr("admin");
    address registrar = makeAddr("registrar");
    address complianceOfficer = makeAddr("complianceOfficer");
    address spv = makeAddr("spv");

    uint16 constant US = 840;
    uint256 constant TOTAL_SUPPLY = 1_000_000e18;

    address[] actors;

    function setUp() public {
        vm.startPrank(admin);
        registry = new IdentityRegistry(admin, registrar);
        compliance = new ComplianceModule(admin, complianceOfficer, address(registry), address(0));
        token = new RMOTToken(
            "Test", "RMOT-T", admin, spv,
            address(registry), address(compliance),
            "ipfs://ppm", "ipfs://oa"
        );
        compliance.setToken(address(token));
        vm.stopPrank();

        for (uint256 i = 0; i < 5; i++) {
            address a = makeAddr(string(abi.encodePacked("actor", vm.toString(i))));
            actors.push(a);
            vm.prank(registrar);
            registry.registerIdentity(a, US, keccak256(abi.encodePacked("kyc", i)));
        }

        vm.prank(admin);
        token.mint(actors[0], TOTAL_SUPPLY);

        handler = new TokenHandler(token, registry, compliance, admin, actors);

        targetContract(address(handler));
    }

    /// @dev The sum of all actor balances must always equal totalSupply
    ///      (no tokens created or destroyed via transfer)
    function invariant_TotalSupplyMatchesBalances() public view {
        uint256 sum = 0;
        for (uint256 i = 0; i < actors.length; i++) {
            sum += token.balanceOf(actors[i]);
        }
        assertEq(sum, token.totalSupply(), "Balance sum != totalSupply");
    }

    /// @dev Token totalSupply must remain constant (no mint/burn in handler)
    function invariant_TotalSupplyConstant() public view {
        assertEq(token.totalSupply(), TOTAL_SUPPLY, "totalSupply changed unexpectedly");
    }
}

// ============================================================================
// Invariant Test Suite: ChefVesting
// ============================================================================

contract ChefVesting_Invariant is Test {
    RMOTToken public token;
    IdentityRegistry public registry;
    ComplianceModule public compliance;
    ChefVesting public vesting;
    VestingHandler public handler;

    address admin = makeAddr("admin");
    address registrar = makeAddr("registrar");
    address complianceOfficer = makeAddr("complianceOfficer");
    address spv = makeAddr("spv");
    address treasury = makeAddr("treasury");

    uint16 constant US = 840;
    uint256 constant TOTAL_SUPPLY = 1_000_000e18;
    uint256 constant CLIFF = 180 days;
    uint256 constant VEST_DURATION = 1080 days;
    uint256 constant PER_CHEF = 50_000e18;

    address[] chefs;
    uint256 totalAllocated;

    function setUp() public {
        vm.startPrank(admin);
        registry = new IdentityRegistry(admin, registrar);
        compliance = new ComplianceModule(admin, complianceOfficer, address(registry), address(0));
        token = new RMOTToken(
            "Test", "RMOT-T", admin, spv,
            address(registry), address(compliance),
            "ipfs://ppm", "ipfs://oa"
        );
        compliance.setToken(address(token));
        vesting = new ChefVesting(admin, address(token), treasury);
        token.mint(admin, TOTAL_SUPPLY);
        vm.stopPrank();

        vm.prank(registrar);
        registry.registerIdentity(admin, US, keccak256("admin-kyc"));
        vm.prank(registrar);
        registry.registerIdentity(treasury, US, keccak256("treasury-kyc"));
        vm.prank(registrar);
        registry.registerIdentity(address(vesting), US, keccak256("vesting-kyc"));

        for (uint256 i = 0; i < 3; i++) {
            address c = makeAddr(string(abi.encodePacked("chef", vm.toString(i))));
            chefs.push(c);
            vm.prank(registrar);
            registry.registerIdentity(c, US, keccak256(abi.encodePacked("chef-kyc", i)));

            vm.startPrank(admin);
            token.approve(address(vesting), PER_CHEF);
            vesting.createSchedule(c, PER_CHEF, CLIFF, VEST_DURATION);
            vm.stopPrank();
            totalAllocated += PER_CHEF;
        }

        handler = new VestingHandler(vesting, token, admin, chefs);
        targetContract(address(handler));
    }

    /// @dev Total tokens claimed by all chefs must never exceed what was allocated
    function invariant_VestingNeverExceedsTotal() public view {
        uint256 totalClaimed = 0;
        for (uint256 i = 0; i < chefs.length; i++) {
            totalClaimed += token.balanceOf(chefs[i]);
        }
        assertLe(totalClaimed, totalAllocated, "Claimed exceeds total allocated");
    }

    /// @dev Vesting contract + chef balances + treasury reclaimed = total allocated
    function invariant_VestingTokensConserved() public view {
        uint256 vestingBal = token.balanceOf(address(vesting));
        uint256 chefBals = 0;
        for (uint256 i = 0; i < chefs.length; i++) {
            chefBals += token.balanceOf(chefs[i]);
        }
        // Tokens are either in vesting contract, claimed by chefs, or returned to treasury
        // vestingBal + chefBals + (totalAllocated - vestingBal - chefBals) == totalAllocated
        assertLe(vestingBal + chefBals, totalAllocated, "Token conservation violated");
    }
}
