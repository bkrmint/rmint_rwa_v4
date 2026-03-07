"use client";

import { useState, useCallback } from "react";
import { type Address, formatUnits } from "viem";
import { publicClient } from "@/lib/contracts/client";
import RMOTTokenABI from "@/lib/contracts/abis/RMOTToken.json";

export type TokenInfo = {
  name: string;
  symbol: string;
  totalSupply: bigint;
  decimals: number;
  spvEntity: Address;
  ppmHash: string;
  operatingAgreementHash: string;
  paused: boolean;
};

export function useRMOTToken(tokenAddress: Address | undefined) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const getTokenInfo = useCallback(async (): Promise<TokenInfo | null> => {
    if (!tokenAddress) return null;
    setLoading(true);
    setError(null);
    try {
      const [name, symbol, totalSupply, decimals, spvEntity, ppmHash, operatingAgreementHash, paused] =
        await Promise.all([
          publicClient.readContract({ address: tokenAddress, abi: RMOTTokenABI, functionName: "name" }),
          publicClient.readContract({ address: tokenAddress, abi: RMOTTokenABI, functionName: "symbol" }),
          publicClient.readContract({ address: tokenAddress, abi: RMOTTokenABI, functionName: "totalSupply" }),
          publicClient.readContract({ address: tokenAddress, abi: RMOTTokenABI, functionName: "decimals" }),
          publicClient.readContract({ address: tokenAddress, abi: RMOTTokenABI, functionName: "spvEntity" }),
          publicClient.readContract({ address: tokenAddress, abi: RMOTTokenABI, functionName: "ppmHash" }),
          publicClient.readContract({ address: tokenAddress, abi: RMOTTokenABI, functionName: "operatingAgreementHash" }),
          publicClient.readContract({ address: tokenAddress, abi: RMOTTokenABI, functionName: "paused" }),
        ]);

      return {
        name: name as string,
        symbol: symbol as string,
        totalSupply: totalSupply as bigint,
        decimals: decimals as number,
        spvEntity: spvEntity as Address,
        ppmHash: ppmHash as string,
        operatingAgreementHash: operatingAgreementHash as string,
        paused: paused as boolean,
      };
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to read token info");
      return null;
    } finally {
      setLoading(false);
    }
  }, [tokenAddress]);

  const getBalance = useCallback(
    async (account: Address): Promise<string> => {
      if (!tokenAddress) return "0";
      try {
        const balance = (await publicClient.readContract({
          address: tokenAddress,
          abi: RMOTTokenABI,
          functionName: "balanceOf",
          args: [account],
        })) as bigint;
        return formatUnits(balance, 18);
      } catch {
        return "0";
      }
    },
    [tokenAddress]
  );

  const isFrozen = useCallback(
    async (account: Address): Promise<boolean> => {
      if (!tokenAddress) return false;
      try {
        return (await publicClient.readContract({
          address: tokenAddress,
          abi: RMOTTokenABI,
          functionName: "frozen",
          args: [account],
        })) as boolean;
      } catch {
        return false;
      }
    },
    [tokenAddress]
  );

  return { getTokenInfo, getBalance, isFrozen, loading, error };
}
