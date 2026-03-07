// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import {IERC20} from "@openzeppelin/contracts/token/ERC20/IERC20.sol";
import {SafeERC20} from "@openzeppelin/contracts/token/ERC20/utils/SafeERC20.sol";
import {AccessControlEnumerable} from "@openzeppelin/contracts/access/extensions/AccessControlEnumerable.sol";
import {ReentrancyGuard} from "@openzeppelin/contracts/utils/ReentrancyGuard.sol";

/// @title ChefVesting
/// @notice Manages RMOT token vesting for chefs/co-owners. Supports multiple
///         vesting schedules with cliff and linear vesting. Admin can revoke
///         unvested tokens (clawback for chef departure).
contract ChefVesting is AccessControlEnumerable, ReentrancyGuard {
    using SafeERC20 for IERC20;

    bytes32 public constant VESTING_ADMIN_ROLE = keccak256("VESTING_ADMIN_ROLE");

    IERC20 public immutable vestingToken;
    address public immutable treasury;

    struct VestingSchedule {
        uint256 totalAmount;
        uint256 claimed;
        uint64 startTime;
        uint64 cliffEnd;
        uint64 vestEnd;
        bool revoked;
    }

    mapping(address => VestingSchedule) public schedules;
    address[] public beneficiaries;

    error ScheduleAlreadyExists(address beneficiary);
    error NoSchedule(address beneficiary);
    error ScheduleRevoked(address beneficiary);
    error CliffNotReached(uint64 cliffEnd, uint256 currentTime);
    error NothingToClaim();
    error ZeroAmount();
    error InvalidSchedule();

    event VestingCreated(address indexed beneficiary, uint256 totalAmount, uint64 cliffEnd, uint64 vestEnd);
    event TokensClaimed(address indexed beneficiary, uint256 amount);
    event VestingRevoked(address indexed beneficiary, uint256 unvestedReturned);

    constructor(address admin, address vestingToken_, address treasury_) {
        _grantRole(DEFAULT_ADMIN_ROLE, admin);
        _grantRole(VESTING_ADMIN_ROLE, admin);
        vestingToken = IERC20(vestingToken_);
        treasury = treasury_;
    }

    /// @notice Create a vesting schedule for a chef
    /// @param beneficiary The chef's wallet address
    /// @param totalAmount Total RMOT tokens to vest
    /// @param cliffDuration Cliff period in seconds (e.g., 6 months = 15552000)
    /// @param vestingDuration Total vesting duration from start (e.g., 36 months)
    function createSchedule(
        address beneficiary,
        uint256 totalAmount,
        uint256 cliffDuration,
        uint256 vestingDuration
    ) external onlyRole(VESTING_ADMIN_ROLE) {
        if (totalAmount == 0) revert ZeroAmount();
        if (vestingDuration == 0 || cliffDuration > vestingDuration) revert InvalidSchedule();
        if (schedules[beneficiary].totalAmount != 0) revert ScheduleAlreadyExists(beneficiary);

        uint64 start = uint64(block.timestamp);
        schedules[beneficiary] = VestingSchedule({
            totalAmount: totalAmount,
            claimed: 0,
            startTime: start,
            cliffEnd: start + uint64(cliffDuration),
            vestEnd: start + uint64(vestingDuration),
            revoked: false
        });
        beneficiaries.push(beneficiary);

        vestingToken.safeTransferFrom(msg.sender, address(this), totalAmount);

        emit VestingCreated(beneficiary, totalAmount, start + uint64(cliffDuration), start + uint64(vestingDuration));
    }

    /// @notice Claim vested tokens
    function claim() external nonReentrant {
        VestingSchedule storage schedule = schedules[msg.sender];
        if (schedule.totalAmount == 0) revert NoSchedule(msg.sender);
        if (schedule.revoked) revert ScheduleRevoked(msg.sender);
        if (block.timestamp < schedule.cliffEnd) {
            revert CliffNotReached(schedule.cliffEnd, block.timestamp);
        }

        uint256 vested = _vestedAmount(schedule);
        uint256 claimable = vested - schedule.claimed;
        if (claimable == 0) revert NothingToClaim();

        schedule.claimed += claimable;
        vestingToken.safeTransfer(msg.sender, claimable);

        emit TokensClaimed(msg.sender, claimable);
    }

    /// @notice Revoke a vesting schedule (clawback for chef departure).
    ///         Already-vested tokens remain claimable; unvested tokens return to treasury.
    function revoke(address beneficiary) external onlyRole(VESTING_ADMIN_ROLE) {
        VestingSchedule storage schedule = schedules[beneficiary];
        if (schedule.totalAmount == 0) revert NoSchedule(beneficiary);
        if (schedule.revoked) revert ScheduleRevoked(beneficiary);

        uint256 vested = _vestedAmount(schedule);
        uint256 unvested = schedule.totalAmount - vested;

        schedule.revoked = true;
        schedule.totalAmount = vested; // only vested amount remains claimable

        if (unvested > 0) {
            vestingToken.safeTransfer(treasury, unvested);
        }

        emit VestingRevoked(beneficiary, unvested);
    }

    /// @notice View the total vested amount for a beneficiary (includes already-claimed)
    function vestedAmount(address beneficiary) external view returns (uint256) {
        VestingSchedule storage schedule = schedules[beneficiary];
        if (schedule.totalAmount == 0) return 0;
        return _vestedAmount(schedule);
    }

    /// @notice View the currently claimable (vested but unclaimed) amount
    function claimable(address beneficiary) external view returns (uint256) {
        VestingSchedule storage schedule = schedules[beneficiary];
        if (schedule.totalAmount == 0 || schedule.revoked) return 0;
        if (block.timestamp < schedule.cliffEnd) return 0;
        return _vestedAmount(schedule) - schedule.claimed;
    }

    /// @notice Number of vesting beneficiaries
    function beneficiaryCount() external view returns (uint256) {
        return beneficiaries.length;
    }

    function _vestedAmount(VestingSchedule storage schedule) internal view returns (uint256) {
        if (block.timestamp < schedule.cliffEnd) return 0;
        if (block.timestamp >= schedule.vestEnd) return schedule.totalAmount;

        return (schedule.totalAmount * (block.timestamp - schedule.startTime))
            / (schedule.vestEnd - schedule.startTime);
    }
}
