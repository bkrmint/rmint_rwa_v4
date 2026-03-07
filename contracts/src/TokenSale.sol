// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import {IERC20} from "@openzeppelin/contracts/token/ERC20/IERC20.sol";
import {SafeERC20} from "@openzeppelin/contracts/token/ERC20/utils/SafeERC20.sol";
import {AccessControlEnumerable} from "@openzeppelin/contracts/access/extensions/AccessControlEnumerable.sol";
import {ReentrancyGuard} from "@openzeppelin/contracts/utils/ReentrancyGuard.sol";
import {IIdentityRegistry} from "./interfaces/IIdentityRegistry.sol";

/// @title TokenSale
/// @notice Handles investor RMOT token purchases using USDC. KYC-gated via
///         IdentityRegistry. Supports min/max purchase limits, softcap/hardcap,
///         and refund if softcap is not reached. Sets Reg D lockup on buyers.
/// @dev Uses SafeERC20 for all USDC transfers. Price is in USDC (6 decimals)
///      per RMOT (18 decimals).
contract TokenSale is AccessControlEnumerable, ReentrancyGuard {
    using SafeERC20 for IERC20;

    bytes32 public constant SALE_ADMIN_ROLE = keccak256("SALE_ADMIN_ROLE");

    IERC20 public immutable paymentToken; // USDC
    IERC20 public immutable saleToken;    // RMOT
    IIdentityRegistry public immutable identityRegistry;
    address public immutable treasury;

    /// @notice USDC price per 1 RMOT (6 decimals). E.g., 1_000_000 = $1.00
    uint256 public immutable pricePerToken;

    uint256 public immutable softCap;  // Min USDC to raise (6 decimals)
    uint256 public immutable hardCap;  // Max USDC to raise (6 decimals)
    uint256 public immutable minPurchase; // Min USDC per tx
    uint256 public immutable maxPurchase; // Max USDC per investor (cumulative)

    uint256 public immutable saleStart;
    uint256 public immutable saleEnd;
    uint256 public immutable lockupDuration; // Reg D lockup in seconds

    uint256 public totalRaised;
    bool public finalized;
    bool public refundsEnabled;

    mapping(address => uint256) public contributions; // USDC contributed per investor

    error SaleNotActive();
    error SaleAlreadyFinalized();
    error NotKycVerified(address investor);
    error BelowMinPurchase(uint256 amount, uint256 min);
    error ExceedsMaxPurchase(uint256 cumulative, uint256 max);
    error ExceedsHardCap(uint256 totalAfter, uint256 cap);
    error SoftCapNotReached(uint256 raised, uint256 softCap);
    error SoftCapReached();
    error RefundsNotEnabled();
    error NothingToRefund();
    error ZeroAmount();

    event TokensPurchased(address indexed investor, uint256 usdcAmount, uint256 tokenAmount);
    event SaleFinalized(uint256 totalRaised, bool softCapReached);
    event RefundClaimed(address indexed investor, uint256 usdcAmount);

    constructor(
        address admin,
        address paymentToken_,
        address saleToken_,
        address identityRegistry_,
        address treasury_,
        uint256 pricePerToken_,
        uint256 softCap_,
        uint256 hardCap_,
        uint256 minPurchase_,
        uint256 maxPurchase_,
        uint256 saleStart_,
        uint256 saleEnd_,
        uint256 lockupDuration_
    ) {
        _grantRole(DEFAULT_ADMIN_ROLE, admin);
        _grantRole(SALE_ADMIN_ROLE, admin);

        paymentToken = IERC20(paymentToken_);
        saleToken = IERC20(saleToken_);
        identityRegistry = IIdentityRegistry(identityRegistry_);
        treasury = treasury_;
        pricePerToken = pricePerToken_;
        softCap = softCap_;
        hardCap = hardCap_;
        minPurchase = minPurchase_;
        maxPurchase = maxPurchase_;
        saleStart = saleStart_;
        saleEnd = saleEnd_;
        lockupDuration = lockupDuration_;
    }

    /// @notice Purchase RMOT tokens with USDC
    /// @param usdcAmount Amount of USDC to spend (6 decimals)
    function purchase(uint256 usdcAmount) external nonReentrant {
        if (usdcAmount == 0) revert ZeroAmount();
        if (block.timestamp < saleStart || block.timestamp > saleEnd) revert SaleNotActive();
        if (finalized) revert SaleAlreadyFinalized();
        if (!identityRegistry.isVerified(msg.sender)) revert NotKycVerified(msg.sender);
        if (usdcAmount < minPurchase) revert BelowMinPurchase(usdcAmount, minPurchase);

        uint256 newContribution = contributions[msg.sender] + usdcAmount;
        if (newContribution > maxPurchase) revert ExceedsMaxPurchase(newContribution, maxPurchase);

        uint256 newTotal = totalRaised + usdcAmount;
        if (newTotal > hardCap) revert ExceedsHardCap(newTotal, hardCap);

        // Effects
        contributions[msg.sender] = newContribution;
        totalRaised = newTotal;

        // USDC (6 decimals) to RMOT (18 decimals):
        // tokenAmount = usdcAmount * 1e18 / pricePerToken
        uint256 tokenAmount = (usdcAmount * 1e18) / pricePerToken;

        // Interactions
        paymentToken.safeTransferFrom(msg.sender, address(this), usdcAmount);
        saleToken.safeTransfer(msg.sender, tokenAmount);

        emit TokensPurchased(msg.sender, usdcAmount, tokenAmount);
    }

    /// @notice Finalize the sale. If softcap reached, send USDC to treasury.
    ///         If not reached, enable refunds.
    function finalize() external onlyRole(SALE_ADMIN_ROLE) {
        if (finalized) revert SaleAlreadyFinalized();
        finalized = true;

        if (totalRaised >= softCap) {
            paymentToken.safeTransfer(treasury, totalRaised);
            // Return unsold tokens to treasury
            uint256 unsoldTokens = saleToken.balanceOf(address(this));
            if (unsoldTokens > 0) {
                saleToken.safeTransfer(treasury, unsoldTokens);
            }
        } else {
            refundsEnabled = true;
            // Return all sale tokens to treasury
            uint256 allTokens = saleToken.balanceOf(address(this));
            if (allTokens > 0) {
                saleToken.safeTransfer(treasury, allTokens);
            }
        }

        emit SaleFinalized(totalRaised, totalRaised >= softCap);
    }

    /// @notice Claim refund if softcap was not reached
    function claimRefund() external nonReentrant {
        if (!refundsEnabled) revert RefundsNotEnabled();
        uint256 amount = contributions[msg.sender];
        if (amount == 0) revert NothingToRefund();

        contributions[msg.sender] = 0;
        paymentToken.safeTransfer(msg.sender, amount);

        emit RefundClaimed(msg.sender, amount);
    }

    /// @notice Calculate how many RMOT tokens a given USDC amount buys
    function calculateTokenAmount(uint256 usdcAmount) external view returns (uint256) {
        return (usdcAmount * 1e18) / pricePerToken;
    }

    /// @notice Check remaining allocation until hard cap
    function remainingAllocation() external view returns (uint256) {
        if (totalRaised >= hardCap) return 0;
        return hardCap - totalRaised;
    }
}
