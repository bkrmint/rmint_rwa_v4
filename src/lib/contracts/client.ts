import { createPublicClient, http, type Chain } from "viem";
import { baseSepolia, foundry } from "viem/chains";

export type ChainEnv = "local" | "tenderly" | "base-sepolia";

function getChainEnv(): ChainEnv {
  const env = process.env.NEXT_PUBLIC_CHAIN_ENV;
  if (env === "local" || env === "tenderly" || env === "base-sepolia") {
    return env;
  }
  return "base-sepolia";
}

function getChainConfig(): { chain: Chain; rpcUrl: string } {
  const env = getChainEnv();

  switch (env) {
    case "local":
      return {
        chain: foundry,
        rpcUrl: "http://127.0.0.1:8545",
      };

    case "tenderly":
      return {
        chain: baseSepolia,
        rpcUrl:
          process.env.NEXT_PUBLIC_TENDERLY_RPC_URL ||
          "http://127.0.0.1:8545",
      };

    default:
      return {
        chain: baseSepolia,
        rpcUrl: `https://base-sepolia.g.alchemy.com/v2/${process.env.NEXT_PUBLIC_ALCHEMY_API_KEY}`,
      };
  }
}

const config = getChainConfig();

export const publicClient = createPublicClient({
  chain: config.chain,
  transport: http(config.rpcUrl),
});

export const chainEnv = getChainEnv();

export function getExplorerUrl(txOrAddress: string, type: "tx" | "address" = "address"): string {
  const env = getChainEnv();

  switch (env) {
    case "local":
      return `#local-${type}/${txOrAddress}`;

    case "tenderly":
      return `#tenderly-${type}/${txOrAddress}`;

    default:
      return `https://sepolia.basescan.org/${type}/${txOrAddress}`;
  }
}
