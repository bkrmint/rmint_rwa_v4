// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import {AccessControlEnumerable} from "@openzeppelin/contracts/access/extensions/AccessControlEnumerable.sol";
import {IComplianceModule} from "./interfaces/IComplianceModule.sol";
import {IIdentityRegistry} from "./interfaces/IIdentityRegistry.sol";

/// @title ComplianceModule
/// @notice Enforces transfer restrictions for ERC-3643 compliant tokens.
///         Checks jurisdiction blacklists, per-address lockups (Reg D 12-month),
///         max holder counts per jurisdiction, and daily transfer volume limits.
contract ComplianceModule is IComplianceModule, AccessControlEnumerable {
    bytes32 public constant COMPLIANCE_ROLE = keccak256("COMPLIANCE_ROLE");

    IIdentityRegistry public identityRegistry;

    mapping(uint16 => bool) public jurisdictionBlacklisted;
    mapping(uint16 => uint256) public maxHoldersPerJurisdiction;
    mapping(uint16 => uint256) public currentHoldersPerJurisdiction;
    mapping(address => uint256) public lockupExpiry;
    mapping(address => bool) private _isHolder;

    uint256 public maxDailyTransferAmount;

    mapping(uint256 => uint256) private _dailyVolume;

    address public token;

    modifier onlyToken() {
        if (msg.sender != token) revert CallerNotToken();
        _;
    }

    constructor(
        address admin,
        address complianceOfficer,
        address identityRegistry_,
        address token_
    ) {
        _grantRole(DEFAULT_ADMIN_ROLE, admin);
        _grantRole(COMPLIANCE_ROLE, complianceOfficer);
        identityRegistry = IIdentityRegistry(identityRegistry_);
        token = token_;
    }

    /// @notice Set the token address. Callable once when token is unset.
    ///         No role restriction since the one-time guard is sufficient and allows
    ///         TokenFactory to call this during atomic deployment.
    function setToken(address token_) external {
        if (token != address(0)) revert TokenAlreadySet();
        if (token_ == address(0)) revert ZeroTokenAddress();
        token = token_;
    }

    /// @inheritdoc IComplianceModule
    function canTransfer(
        address from,
        address to,
        uint256 amount
    ) external view returns (bool) {
        if (from == address(0) || to == address(0)) return true;

        if (!identityRegistry.isVerified(from)) return false;
        if (!identityRegistry.isVerified(to)) return false;

        if (lockupExpiry[from] > block.timestamp) return false;

        uint16 toCountry = identityRegistry.getCountryCode(to);

        if (jurisdictionBlacklisted[toCountry]) return false;

        if (!_isHolder[to] && maxHoldersPerJurisdiction[toCountry] > 0) {
            if (currentHoldersPerJurisdiction[toCountry] >= maxHoldersPerJurisdiction[toCountry]) {
                return false;
            }
        }

        if (maxDailyTransferAmount > 0) {
            uint256 today = block.timestamp / 1 days;
            if (_dailyVolume[today] + amount > maxDailyTransferAmount) return false;
        }

        return true;
    }

    /// @inheritdoc IComplianceModule
    function transferred(
        address from,
        address to,
        uint256 amount
    ) external onlyToken {
        if (from == address(0) || to == address(0)) return;

        uint256 today = block.timestamp / 1 days;
        _dailyVolume[today] += amount;

        if (!_isHolder[to]) {
            _isHolder[to] = true;
            uint16 toCountry = identityRegistry.getCountryCode(to);
            currentHoldersPerJurisdiction[toCountry]++;
        }
    }

    /// @inheritdoc IComplianceModule
    function setLockup(address account, uint256 lockupExpiry_) external onlyRole(COMPLIANCE_ROLE) {
        lockupExpiry[account] = lockupExpiry_;
        emit LockupSet(account, lockupExpiry_);
    }

    /// @inheritdoc IComplianceModule
    function getLockupExpiry(address account) external view returns (uint256) {
        return lockupExpiry[account];
    }

    /// @notice Blacklist a jurisdiction from receiving tokens
    function blacklistJurisdiction(uint16 countryCode) external onlyRole(COMPLIANCE_ROLE) {
        jurisdictionBlacklisted[countryCode] = true;
        emit JurisdictionBlacklisted(countryCode);
    }

    /// @notice Remove a jurisdiction from the blacklist
    function whitelistJurisdiction(uint16 countryCode) external onlyRole(COMPLIANCE_ROLE) {
        jurisdictionBlacklisted[countryCode] = false;
        emit JurisdictionWhitelisted(countryCode);
    }

    /// @notice Set the max number of token holders in a jurisdiction
    function setMaxHoldersPerJurisdiction(
        uint16 countryCode,
        uint256 maxHolders
    ) external onlyRole(COMPLIANCE_ROLE) {
        maxHoldersPerJurisdiction[countryCode] = maxHolders;
        emit MaxHoldersPerJurisdictionSet(countryCode, maxHolders);
    }

    /// @notice Set the max daily transfer volume (0 = unlimited)
    function setMaxDailyTransfer(uint256 amount) external onlyRole(COMPLIANCE_ROLE) {
        maxDailyTransferAmount = amount;
        emit MaxDailyTransferSet(amount);
    }

    /// @notice Update the identity registry reference
    function setIdentityRegistry(address identityRegistry_) external onlyRole(DEFAULT_ADMIN_ROLE) {
        identityRegistry = IIdentityRegistry(identityRegistry_);
    }
}
