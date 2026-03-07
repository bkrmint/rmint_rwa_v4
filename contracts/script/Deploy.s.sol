// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import {Script, console} from "forge-std/Script.sol";
import {TokenFactory} from "../src/TokenFactory.sol";

/// @title Deploy
/// @notice Deploys the TokenFactory to Base Sepolia (or any target chain).
///         Individual restaurant tokens are deployed later via the factory.
///
/// Usage:
///   forge script script/Deploy.s.sol:Deploy \
///     --rpc-url $BASE_SEPOLIA_RPC_URL \
///     --broadcast \
///     --verify \
///     -vvvv
contract Deploy is Script {
    function run() external {
        uint256 deployerPrivateKey = vm.envUint("DEPLOYER_PRIVATE_KEY");
        address deployer = vm.addr(deployerPrivateKey);

        console.log("Deployer address:", deployer);
        console.log("Chain ID:", block.chainid);

        vm.startBroadcast(deployerPrivateKey);

        TokenFactory factory = new TokenFactory(deployer);

        vm.stopBroadcast();

        console.log("--- Deployment Complete ---");
        console.log("TokenFactory:", address(factory));
        console.log("Admin:", deployer);
    }
}
