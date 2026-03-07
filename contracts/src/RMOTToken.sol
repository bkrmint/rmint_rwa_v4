// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import {ERC20} from "@openzeppelin/contracts/token/ERC20/ERC20.sol";
import {ERC20Burnable} from "@openzeppelin/contracts/token/ERC20/extensions/ERC20Burnable.sol";
import {ERC20Pausable} from "@openzeppelin/contracts/token/ERC20/extensions/ERC20Pausable.sol";
import {AccessControlEnumerable} from "@openzeppelin/contracts/access/extensions/AccessControlEnumerable.sol";
import {ReentrancyGuard} from "@openzeppelin/contracts/utils/ReentrancyGuard.sol";
import {IIdentityRegistry} from "./interfaces/IIdentityRegistry.sol";
import {IComplianceModule} from "./interfaces/IComplianceModule.sol";

/// @title RMOTToken
/// @notice ERC-3643 compliant restaurant equity token. Each restaurant has its
///         own RMOTToken deployment linked to an IdentityRegistry and ComplianceModule.
///         Transfer restrictions enforce KYC verification, jurisdiction rules,
///         and Reg D 12-month lockup periods.
contract RMOTToken is ERC20, ERC20Burnable, ERC20Pausable, AccessControlEnumerable, ReentrancyGuard {
    bytes32 public constant MINTER_ROLE = keccak256("MINTER_ROLE");
    bytes32 public constant COMPLIANCE_ROLE = keccak256("COMPLIANCE_ROLE");
    bytes32 public constant REGULATOR_ROLE = keccak256("REGULATOR_ROLE");

    IIdentityRegistry public identityRegistry;
    IComplianceModule public complianceModule;

    /// @notice SPV LLC wallet address that holds legal title to restaurant assets
    address public immutable spvEntity;

    /// @notice IPFS hash of the Private Placement Memorandum
    string public ppmHash;

    /// @notice IPFS hash of the SPV Operating Agreement
    string public operatingAgreementHash;

    /// @notice Per-address frozen balance (compliance freeze)
    mapping(address => bool) public frozen;

    /// @dev Transient flag to bypass compliance in forceTransfer
    bool private _bypassCompliance;

    error ZeroSpvAddress();
    error ZeroRegistryAddress();
    error ZeroComplianceAddress();
    error ZeroAddress();
    error AccountFrozenError(address account);
    error TransferNotCompliant(address from, address to, uint256 amount);

    event AccountFrozen(address indexed account, address indexed by);
    event AccountUnfrozen(address indexed account, address indexed by);
    event ForceTransfer(address indexed from, address indexed to, uint256 amount, address indexed by);
    event TransferBlocked(address indexed from, address indexed to, uint256 amount, string reason);
    event ComplianceModuleUpdated(address indexed oldModule, address indexed newModule);
    event IdentityRegistryUpdated(address indexed oldRegistry, address indexed newRegistry);
    event LegalDocumentUpdated(string docType, string ipfsHash);

    constructor(
        string memory name_,
        string memory symbol_,
        address admin,
        address spvEntity_,
        address identityRegistry_,
        address complianceModule_,
        string memory ppmHash_,
        string memory operatingAgreementHash_
    ) ERC20(name_, symbol_) {
        if (spvEntity_ == address(0)) revert ZeroSpvAddress();
        if (identityRegistry_ == address(0)) revert ZeroRegistryAddress();
        if (complianceModule_ == address(0)) revert ZeroComplianceAddress();

        spvEntity = spvEntity_;
        identityRegistry = IIdentityRegistry(identityRegistry_);
        complianceModule = IComplianceModule(complianceModule_);
        ppmHash = ppmHash_;
        operatingAgreementHash = operatingAgreementHash_;

        _grantRole(DEFAULT_ADMIN_ROLE, admin);
        _grantRole(MINTER_ROLE, admin);
        _grantRole(COMPLIANCE_ROLE, admin);
        _grantRole(REGULATOR_ROLE, admin);
    }

    /// @notice Mint tokens (typically to Treasury Safe during initial distribution)
    function mint(address to, uint256 amount) external onlyRole(MINTER_ROLE) {
        _mint(to, amount);
    }

    /// @notice Emergency pause -- halts all transfers globally
    function pause() external onlyRole(REGULATOR_ROLE) {
        _pause();
    }

    /// @notice Resume transfers after emergency pause
    function unpause() external onlyRole(REGULATOR_ROLE) {
        _unpause();
    }

    /// @notice Freeze a specific account (AML/compliance requirement)
    function freeze(address account) external onlyRole(COMPLIANCE_ROLE) {
        frozen[account] = true;
        emit AccountFrozen(account, msg.sender);
    }

    /// @notice Unfreeze a previously frozen account
    function unfreeze(address account) external onlyRole(COMPLIANCE_ROLE) {
        frozen[account] = false;
        emit AccountUnfrozen(account, msg.sender);
    }

    /// @notice Force transfer for legal recovery (court orders).
    ///         Bypasses freeze and compliance checks.
    function forceTransfer(
        address from,
        address to,
        uint256 amount
    ) external onlyRole(COMPLIANCE_ROLE) nonReentrant {
        _bypassCompliance = true;
        _transfer(from, to, amount);
        _bypassCompliance = false;
        emit ForceTransfer(from, to, amount, msg.sender);
    }

    /// @notice Update the compliance module reference
    function setComplianceModule(address newModule) external onlyRole(DEFAULT_ADMIN_ROLE) {
        if (newModule == address(0)) revert ZeroAddress();
        address old = address(complianceModule);
        complianceModule = IComplianceModule(newModule);
        emit ComplianceModuleUpdated(old, newModule);
    }

    /// @notice Update the identity registry reference
    function setIdentityRegistry(address newRegistry) external onlyRole(DEFAULT_ADMIN_ROLE) {
        if (newRegistry == address(0)) revert ZeroAddress();
        address old = address(identityRegistry);
        identityRegistry = IIdentityRegistry(newRegistry);
        emit IdentityRegistryUpdated(old, newRegistry);
    }

    /// @notice Update the PPM IPFS hash
    function setPpmHash(string calldata hash) external onlyRole(DEFAULT_ADMIN_ROLE) {
        ppmHash = hash;
        emit LegalDocumentUpdated("PPM", hash);
    }

    /// @notice Update the Operating Agreement IPFS hash
    function setOperatingAgreementHash(string calldata hash) external onlyRole(DEFAULT_ADMIN_ROLE) {
        operatingAgreementHash = hash;
        emit LegalDocumentUpdated("OA", hash);
    }

    /// @dev ERC-3643 compliance: check identity + compliance before every transfer.
    ///      Bypassed during forceTransfer (legal recovery).
    function _update(
        address from,
        address to,
        uint256 value
    ) internal override(ERC20, ERC20Pausable) {
        bool isRegularTransfer = from != address(0) && to != address(0) && !_bypassCompliance;

        if (isRegularTransfer) {
            if (frozen[from]) revert AccountFrozenError(from);
            if (frozen[to]) revert AccountFrozenError(to);

            if (!complianceModule.canTransfer(from, to, value)) {
                emit TransferBlocked(from, to, value, "compliance check failed");
                revert TransferNotCompliant(from, to, value);
            }
        }

        super._update(from, to, value);

        if (isRegularTransfer) {
            complianceModule.transferred(from, to, value);
        }
    }

    /// @inheritdoc AccessControlEnumerable
    function supportsInterface(
        bytes4 interfaceId
    ) public view override(AccessControlEnumerable) returns (bool) {
        return super.supportsInterface(interfaceId);
    }
}
