// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import {AccessControlEnumerable} from "@openzeppelin/contracts/access/extensions/AccessControlEnumerable.sol";
import {IIdentityRegistry} from "./interfaces/IIdentityRegistry.sol";

/// @title IdentityRegistry
/// @notice On-chain KYC/identity whitelist for ERC-3643 compliant token transfers.
///         Backend calls registerIdentity() after KYC provider approves a user.
///         RMOTToken checks isVerified() before every transfer.
/// @dev Identity struct is storage-packed: verified(bool) + countryCode(uint16) +
///      registeredAt(uint48) fit in one 32-byte slot; kycHash occupies the second slot.
contract IdentityRegistry is IIdentityRegistry, AccessControlEnumerable {
    bytes32 public constant REGISTRAR_ROLE = keccak256("REGISTRAR_ROLE");

    mapping(address => Identity) private _identities;
    uint256 private _verifiedCount;

    constructor(address admin, address registrar) {
        _grantRole(DEFAULT_ADMIN_ROLE, admin);
        _grantRole(REGISTRAR_ROLE, registrar);
    }

    /// @inheritdoc IIdentityRegistry
    function registerIdentity(
        address wallet,
        uint16 countryCode,
        bytes32 kycHash
    ) external onlyRole(REGISTRAR_ROLE) {
        if (wallet == address(0)) revert ZeroAddress();
        if (_identities[wallet].verified) revert AlreadyRegistered(wallet);

        _identities[wallet] = Identity({
            verified: true,
            countryCode: countryCode,
            registeredAt: uint48(block.timestamp),
            kycHash: kycHash
        });
        _verifiedCount++;

        emit IdentityRegistered(wallet, countryCode, kycHash);
    }

    /// @inheritdoc IIdentityRegistry
    function removeIdentity(address wallet) external onlyRole(REGISTRAR_ROLE) {
        if (!_identities[wallet].verified) revert NotRegistered(wallet);

        delete _identities[wallet];
        _verifiedCount--;

        emit IdentityRemoved(wallet);
    }

    /// @inheritdoc IIdentityRegistry
    function updateIdentity(
        address wallet,
        uint16 countryCode,
        bytes32 kycHash
    ) external onlyRole(REGISTRAR_ROLE) {
        if (!_identities[wallet].verified) revert NotRegistered(wallet);

        _identities[wallet].countryCode = countryCode;
        _identities[wallet].kycHash = kycHash;

        emit IdentityUpdated(wallet, countryCode, kycHash);
    }

    /// @inheritdoc IIdentityRegistry
    function isVerified(address wallet) external view returns (bool) {
        return _identities[wallet].verified;
    }

    /// @inheritdoc IIdentityRegistry
    function getIdentity(address wallet) external view returns (Identity memory) {
        return _identities[wallet];
    }

    /// @inheritdoc IIdentityRegistry
    function getCountryCode(address wallet) external view returns (uint16) {
        return _identities[wallet].countryCode;
    }

    /// @notice Number of currently verified identities
    function verifiedCount() external view returns (uint256) {
        return _verifiedCount;
    }
}
