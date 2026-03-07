// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import {ERC20} from "@openzeppelin/contracts/token/ERC20/ERC20.sol";

/// @title MockUSDC
/// @notice Mintable ERC-20 with 6 decimals for local Anvil testing.
///         Anyone can call mint() -- this is intentionally permissionless for dev use only.
contract MockUSDC is ERC20 {
    constructor() ERC20("USD Coin (Mock)", "USDC") {}

    function decimals() public pure override returns (uint8) {
        return 6;
    }

    /// @notice Mint tokens to any address (dev/test only -- no access control)
    function mint(address to, uint256 amount) external {
        _mint(to, amount);
    }
}
