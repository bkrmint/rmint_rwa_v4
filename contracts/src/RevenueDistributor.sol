// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import {IERC20} from "@openzeppelin/contracts/token/ERC20/IERC20.sol";
import {SafeERC20} from "@openzeppelin/contracts/token/ERC20/utils/SafeERC20.sol";
import {AccessControlEnumerable} from "@openzeppelin/contracts/access/extensions/AccessControlEnumerable.sol";
import {ReentrancyGuard} from "@openzeppelin/contracts/utils/ReentrancyGuard.sol";

/// @title RevenueDistributor
/// @notice Distributes USDC revenue to RMOT token holders on a pro-rata basis.
///         Uses an epoch-based snapshot pattern: admin deposits USDC for a new epoch,
///         and token holders can claim their share based on their RMOT balance at the
///         time the epoch was created. This avoids ERC20Snapshot dependency and works
///         with the existing non-upgradeable RMOTToken.
/// @dev Each epoch records a mapping of RMOT balances at creation time (snapshotted
///      off-chain or via manual registration). For simplicity in the MVP, token holders
///      must register their balance before claiming.
contract RevenueDistributor is AccessControlEnumerable, ReentrancyGuard {
    using SafeERC20 for IERC20;

    bytes32 public constant DISTRIBUTOR_ROLE = keccak256("DISTRIBUTOR_ROLE");

    IERC20 public immutable rewardToken; // USDC
    IERC20 public immutable equityToken; // RMOT

    struct Epoch {
        uint256 totalReward;       // USDC deposited for this epoch
        uint256 totalShares;       // Total RMOT shares registered for this epoch
        uint256 claimedReward;     // USDC claimed so far
        uint64 createdAt;
        bool finalized;
    }

    uint256 public epochCount;
    mapping(uint256 => Epoch) public epochs;
    mapping(uint256 => mapping(address => uint256)) public epochShares; // epoch => holder => RMOT balance
    mapping(uint256 => mapping(address => bool)) public epochClaimed;

    error EpochNotFinalized(uint256 epochId);
    error EpochAlreadyFinalized(uint256 epochId);
    error AlreadyClaimed(uint256 epochId, address holder);
    error NoShares(uint256 epochId, address holder);
    error ZeroReward();
    error SharesAlreadyRegistered(uint256 epochId, address holder);
    error EpochDoesNotExist(uint256 epochId);

    event EpochCreated(uint256 indexed epochId, uint256 totalReward);
    event SharesRegistered(uint256 indexed epochId, address indexed holder, uint256 shares);
    event EpochFinalized(uint256 indexed epochId, uint256 totalShares);
    event RewardClaimed(uint256 indexed epochId, address indexed holder, uint256 reward);

    constructor(address admin, address rewardToken_, address equityToken_) {
        _grantRole(DEFAULT_ADMIN_ROLE, admin);
        _grantRole(DISTRIBUTOR_ROLE, admin);
        rewardToken = IERC20(rewardToken_);
        equityToken = IERC20(equityToken_);
    }

    /// @notice Create a new distribution epoch by depositing USDC
    /// @param rewardAmount USDC amount to distribute (6 decimals)
    function createEpoch(uint256 rewardAmount) external onlyRole(DISTRIBUTOR_ROLE) {
        if (rewardAmount == 0) revert ZeroReward();

        uint256 epochId = epochCount++;
        epochs[epochId] = Epoch({
            totalReward: rewardAmount,
            totalShares: 0,
            claimedReward: 0,
            createdAt: uint64(block.timestamp),
            finalized: false
        });

        rewardToken.safeTransferFrom(msg.sender, address(this), rewardAmount);

        emit EpochCreated(epochId, rewardAmount);
    }

    /// @notice Register holder balances for an epoch (admin batches this from on-chain reads)
    /// @param epochId The epoch to register for
    /// @param holders Array of holder addresses
    /// @param shares Array of RMOT balances (18 decimals)
    function registerShares(
        uint256 epochId,
        address[] calldata holders,
        uint256[] calldata shares
    ) external onlyRole(DISTRIBUTOR_ROLE) {
        if (epochId >= epochCount) revert EpochDoesNotExist(epochId);
        Epoch storage epoch = epochs[epochId];
        if (epoch.finalized) revert EpochAlreadyFinalized(epochId);

        for (uint256 i = 0; i < holders.length; i++) {
            if (epochShares[epochId][holders[i]] != 0) {
                revert SharesAlreadyRegistered(epochId, holders[i]);
            }
            epochShares[epochId][holders[i]] = shares[i];
            epoch.totalShares += shares[i];
            emit SharesRegistered(epochId, holders[i], shares[i]);
        }
    }

    /// @notice Finalize an epoch after all shares are registered. No more registrations allowed.
    function finalizeEpoch(uint256 epochId) external onlyRole(DISTRIBUTOR_ROLE) {
        if (epochId >= epochCount) revert EpochDoesNotExist(epochId);
        Epoch storage epoch = epochs[epochId];
        if (epoch.finalized) revert EpochAlreadyFinalized(epochId);

        epoch.finalized = true;
        emit EpochFinalized(epochId, epoch.totalShares);
    }

    /// @notice Claim USDC reward for a finalized epoch
    function claim(uint256 epochId) external nonReentrant {
        if (epochId >= epochCount) revert EpochDoesNotExist(epochId);
        Epoch storage epoch = epochs[epochId];
        if (!epoch.finalized) revert EpochNotFinalized(epochId);
        if (epochClaimed[epochId][msg.sender]) revert AlreadyClaimed(epochId, msg.sender);

        uint256 holderShares = epochShares[epochId][msg.sender];
        if (holderShares == 0) revert NoShares(epochId, msg.sender);

        uint256 reward = (epoch.totalReward * holderShares) / epoch.totalShares;
        epochClaimed[epochId][msg.sender] = true;
        epoch.claimedReward += reward;

        rewardToken.safeTransfer(msg.sender, reward);

        emit RewardClaimed(epochId, msg.sender, reward);
    }

    /// @notice Calculate the reward a holder would receive for an epoch
    function calculateReward(uint256 epochId, address holder) external view returns (uint256) {
        if (epochId >= epochCount) return 0;
        Epoch storage epoch = epochs[epochId];
        if (epoch.totalShares == 0) return 0;

        uint256 holderShares = epochShares[epochId][holder];
        return (epoch.totalReward * holderShares) / epoch.totalShares;
    }
}
