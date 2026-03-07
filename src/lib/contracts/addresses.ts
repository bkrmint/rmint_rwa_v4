import { type Address } from "viem";
import { type ChainEnv } from "./client";

export const CHAIN_IDS = {
  LOCAL: 31337,
  BASE_SEPOLIA: 84532,
  BASE_MAINNET: 8453,
} as const;

type ContractAddresses = {
  tokenFactory: Address;
  usdc: Address;
};

const addresses: Record<number, ContractAddresses> = {
  [CHAIN_IDS.LOCAL]: {
    // Populated after `make deploy-local` -- these are placeholders.
    // Anvil uses deterministic deployment so addresses are stable across restarts
    // as long as the deploy script order doesn't change.
    tokenFactory: "0x0000000000000000000000000000000000000000" as Address,
    usdc: "0x0000000000000000000000000000000000000000" as Address,
  },
  [CHAIN_IDS.BASE_SEPOLIA]: {
    tokenFactory: "0x0000000000000000000000000000000000000000" as Address,
    usdc: "0x036CbD53842c5426634e7929541eC2318f3dCF7e" as Address,
  },
  [CHAIN_IDS.BASE_MAINNET]: {
    tokenFactory: "0x0000000000000000000000000000000000000000" as Address,
    usdc: "0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913" as Address,
  },
};

const chainEnvToChainId: Record<ChainEnv, number> = {
  local: CHAIN_IDS.LOCAL,
  tenderly: CHAIN_IDS.BASE_SEPOLIA,
  "base-sepolia": CHAIN_IDS.BASE_SEPOLIA,
};

export function getChainId(env: ChainEnv): number {
  return chainEnvToChainId[env];
}

export function getContractAddresses(chainId: number): ContractAddresses {
  const addrs = addresses[chainId];
  if (!addrs) throw new Error(`No contract addresses for chain ${chainId}`);
  return addrs;
}

export const TEST_RESTAURANT_ID =
  "0x11cdb08ed9b8dcda1e4460f9f5c83ae366a7c0b83a878fcf38064cf36c763ee6" as `0x${string}`;

export const ANVIL_ACCOUNTS = {
  deployer: "0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266" as Address,
  registrar: "0x70997970C51812dc3A010C7d01b50e0d17dc79C8" as Address,
  compliance: "0x3C44CdDdB6a900fa2b585dd299e03d12FA4293BC" as Address,
  spv: "0x90F79bf6EB2c4f870365E785982E1f101E93b906" as Address,
  investor: "0x15d34AAf54267DB7D7c367839AAf71A00a2C6A65" as Address,
  chef: "0x9965507D1a55bcC2695C58ba16FB37d819B0A4dc" as Address,
} as const;

export default addresses;
