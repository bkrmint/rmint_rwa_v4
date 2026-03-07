// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import {AccessControlEnumerable} from "@openzeppelin/contracts/access/extensions/AccessControlEnumerable.sol";
import {RMOTToken} from "./RMOTToken.sol";
import {IdentityRegistry} from "./IdentityRegistry.sol";
import {ComplianceModule} from "./ComplianceModule.sol";

/// @title TokenFactory
/// @notice Deploys the full ERC-3643 suite (RMOTToken + IdentityRegistry +
///         ComplianceModule) per restaurant tokenization. Each deployment is
///         recorded on-chain for transparency and verification.
contract TokenFactory is AccessControlEnumerable {
    bytes32 public constant DEPLOYER_ROLE = keccak256("DEPLOYER_ROLE");

    struct RestaurantDeployment {
        address token;
        address identityRegistry;
        address complianceModule;
        address spvEntity;
        string name;
        string symbol;
        uint256 deployedAt;
    }

    /// @notice All restaurant deployments indexed by a bytes32 restaurant ID
    mapping(bytes32 => RestaurantDeployment) public deployments;

    /// @notice Ordered list of all deployed restaurant IDs
    bytes32[] public deployedRestaurants;

    error AlreadyDeployed(bytes32 restaurantId);
    error ZeroSpvAddress();

    event RestaurantTokenized(
        bytes32 indexed restaurantId,
        address token,
        address identityRegistry,
        address complianceModule,
        address spvEntity,
        string name,
        string symbol
    );

    constructor(address admin) {
        _grantRole(DEFAULT_ADMIN_ROLE, admin);
        _grantRole(DEPLOYER_ROLE, admin);
    }

    /// @notice Deploy the full contract suite for a new restaurant
    /// @param restaurantId Unique identifier for the restaurant (e.g., keccak256 of legal name)
    /// @param name Token name (e.g., "Bistro Nouveau Equity")
    /// @param symbol Token symbol (e.g., "RMOT-BN")
    /// @param spvAddress SPV LLC wallet address
    /// @param registrar Address authorized to register identities (backend service wallet)
    /// @param complianceOfficer Address authorized to manage compliance rules
    /// @param ppmHash IPFS hash of Private Placement Memorandum
    /// @param operatingAgreementHash IPFS hash of Operating Agreement
    /// @return tokenAddr The deployed RMOTToken address
    /// @return registryAddr The deployed IdentityRegistry address
    /// @return complianceAddr The deployed ComplianceModule address
    function deployRestaurantToken(
        bytes32 restaurantId,
        string calldata name,
        string calldata symbol,
        address spvAddress,
        address registrar,
        address complianceOfficer,
        string calldata ppmHash,
        string calldata operatingAgreementHash
    )
        external
        onlyRole(DEPLOYER_ROLE)
        returns (address tokenAddr, address registryAddr, address complianceAddr)
    {
        if (deployments[restaurantId].token != address(0)) revert AlreadyDeployed(restaurantId);
        if (spvAddress == address(0)) revert ZeroSpvAddress();

        IdentityRegistry registry = new IdentityRegistry(msg.sender, registrar);

        ComplianceModule compliance = new ComplianceModule(
            msg.sender,
            complianceOfficer,
            address(registry),
            address(0)
        );

        RMOTToken token = new RMOTToken(
            name,
            symbol,
            msg.sender,
            spvAddress,
            address(registry),
            address(compliance),
            ppmHash,
            operatingAgreementHash
        );

        compliance.setToken(address(token));

        deployments[restaurantId] = RestaurantDeployment({
            token: address(token),
            identityRegistry: address(registry),
            complianceModule: address(compliance),
            spvEntity: spvAddress,
            name: name,
            symbol: symbol,
            deployedAt: block.timestamp
        });
        deployedRestaurants.push(restaurantId);

        emit RestaurantTokenized(
            restaurantId,
            address(token),
            address(registry),
            address(compliance),
            spvAddress,
            name,
            symbol
        );

        return (address(token), address(registry), address(compliance));
    }

    /// @notice Get the number of deployed restaurants
    function deploymentCount() external view returns (uint256) {
        return deployedRestaurants.length;
    }

    /// @notice Get full deployment info by restaurant ID
    function getDeployment(bytes32 restaurantId) external view returns (RestaurantDeployment memory) {
        return deployments[restaurantId];
    }
}
