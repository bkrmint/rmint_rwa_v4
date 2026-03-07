"use client";

import { useState, useCallback } from "react";
import { type Address } from "viem";
import { publicClient } from "@/lib/contracts/client";
import IdentityRegistryABI from "@/lib/contracts/abis/IdentityRegistry.json";

export type OnChainIdentity = {
  verified: boolean;
  countryCode: number;
  kycHash: `0x${string}`;
  registeredAt: bigint;
};

export function useIdentityRegistry(registryAddress: Address | undefined) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const isVerified = useCallback(
    async (wallet: Address): Promise<boolean> => {
      if (!registryAddress) return false;
      try {
        return (await publicClient.readContract({
          address: registryAddress,
          abi: IdentityRegistryABI,
          functionName: "isVerified",
          args: [wallet],
        })) as boolean;
      } catch {
        return false;
      }
    },
    [registryAddress]
  );

  const getIdentity = useCallback(
    async (wallet: Address): Promise<OnChainIdentity | null> => {
      if (!registryAddress) return null;
      setLoading(true);
      setError(null);
      try {
        const result = (await publicClient.readContract({
          address: registryAddress,
          abi: IdentityRegistryABI,
          functionName: "getIdentity",
          args: [wallet],
        })) as [boolean, number, `0x${string}`, bigint];

        return {
          verified: result[0],
          countryCode: result[1],
          kycHash: result[2],
          registeredAt: result[3],
        };
      } catch (e) {
        setError(e instanceof Error ? e.message : "Failed to read identity");
        return null;
      } finally {
        setLoading(false);
      }
    },
    [registryAddress]
  );

  const getVerifiedCount = useCallback(async (): Promise<number> => {
    if (!registryAddress) return 0;
    try {
      const count = (await publicClient.readContract({
        address: registryAddress,
        abi: IdentityRegistryABI,
        functionName: "verifiedCount",
      })) as bigint;
      return Number(count);
    } catch {
      return 0;
    }
  }, [registryAddress]);

  return { isVerified, getIdentity, getVerifiedCount, loading, error };
}
