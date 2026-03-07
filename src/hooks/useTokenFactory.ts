"use client";

import { useState, useCallback } from "react";
import { type Address } from "viem";
import { publicClient } from "@/lib/contracts/client";
import TokenFactoryABI from "@/lib/contracts/abis/TokenFactory.json";

export type RestaurantDeployment = {
  token: Address;
  identityRegistry: Address;
  complianceModule: Address;
  spvEntity: Address;
  name: string;
  symbol: string;
  deployedAt: bigint;
};

export function useTokenFactory(factoryAddress: Address | undefined) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const getDeployment = useCallback(
    async (restaurantId: `0x${string}`): Promise<RestaurantDeployment | null> => {
      if (!factoryAddress) return null;
      setLoading(true);
      setError(null);
      try {
        const result = (await publicClient.readContract({
          address: factoryAddress,
          abi: TokenFactoryABI,
          functionName: "getDeployment",
          args: [restaurantId],
        })) as [Address, Address, Address, Address, string, string, bigint];

        return {
          token: result[0],
          identityRegistry: result[1],
          complianceModule: result[2],
          spvEntity: result[3],
          name: result[4],
          symbol: result[5],
          deployedAt: result[6],
        };
      } catch (e) {
        setError(e instanceof Error ? e.message : "Failed to read deployment");
        return null;
      } finally {
        setLoading(false);
      }
    },
    [factoryAddress]
  );

  const getDeploymentCount = useCallback(async (): Promise<number> => {
    if (!factoryAddress) return 0;
    try {
      const count = (await publicClient.readContract({
        address: factoryAddress,
        abi: TokenFactoryABI,
        functionName: "deploymentCount",
      })) as bigint;
      return Number(count);
    } catch {
      return 0;
    }
  }, [factoryAddress]);

  return { getDeployment, getDeploymentCount, loading, error };
}
