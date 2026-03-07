// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

/// @title IComplianceModule
/// @notice Transfer restriction engine interface for ERC-3643 compliant tokens.
///         Enforces jurisdiction blacklists, per-address lockups (Reg D 12-month),
///         max holder counts per jurisdiction, and daily transfer volume limits.
interface IComplianceModule {
    error CallerNotToken();
    error TokenAlreadySet();
    error ZeroTokenAddress();

    event JurisdictionBlacklisted(uint16 indexed countryCode);
    event JurisdictionWhitelisted(uint16 indexed countryCode);
    event MaxHoldersPerJurisdictionSet(uint16 indexed countryCode, uint256 maxHolders);
    event LockupSet(address indexed account, uint256 lockupExpiry);
    event MaxDailyTransferSet(uint256 amount);

    function canTransfer(address from, address to, uint256 amount) external view returns (bool);
    function transferred(address from, address to, uint256 amount) external;
    function setLockup(address account, uint256 lockupExpiry) external;
    function getLockupExpiry(address account) external view returns (uint256);
}
