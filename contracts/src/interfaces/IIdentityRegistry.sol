// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

/// @title IIdentityRegistry
/// @notice On-chain KYC/identity whitelist interface for ERC-3643 compliant tokens.
///         RMOTToken checks isVerified() before every transfer.
interface IIdentityRegistry {
    struct Identity {
        bool verified;
        uint16 countryCode;
        uint48 registeredAt;
        bytes32 kycHash;
    }

    error ZeroAddress();
    error AlreadyRegistered(address wallet);
    error NotRegistered(address wallet);

    event IdentityRegistered(address indexed wallet, uint16 indexed countryCode, bytes32 kycHash);
    event IdentityRemoved(address indexed wallet);
    event IdentityUpdated(address indexed wallet, uint16 indexed countryCode, bytes32 kycHash);

    function registerIdentity(address wallet, uint16 countryCode, bytes32 kycHash) external;
    function removeIdentity(address wallet) external;
    function updateIdentity(address wallet, uint16 countryCode, bytes32 kycHash) external;
    function isVerified(address wallet) external view returns (bool);
    function getIdentity(address wallet) external view returns (Identity memory);
    function getCountryCode(address wallet) external view returns (uint16);
}
