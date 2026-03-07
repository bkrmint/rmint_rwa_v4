# 06 -- On-Chain Integration: Smart Contracts in the Agentic Canvas

**Parent:** [00-OVERVIEW.md](./00-OVERVIEW.md)
**Depends On:** [02-CARD-SYSTEM.md](./02-CARD-SYSTEM.md), [04-AGENT-ARCHITECTURE.md](./04-AGENT-ARCHITECTURE.md)

---

## Table of Contents

1. [Contract Suite Overview](#1-contract-suite-overview)
2. [V4 vs V5 Integration Model](#2-v4-vs-v5-integration-model)
3. [On-Chain Agent Tools](#3-on-chain-agent-tools)
4. [On-Chain Card Components](#4-on-chain-card-components)
5. [Lifecycle Plugin Mapping](#5-lifecycle-plugin-mapping)
6. [Wallet & Transaction Flow](#6-wallet--transaction-flow)
7. [Chain Configuration](#7-chain-configuration)
8. [File Structure](#8-file-structure)

---

## 1. Contract Suite Overview

The RMINT smart contract suite is built with Foundry (Solidity 0.8.24) and deployed on Base (Sepolia testnet, mainnet target). **Contracts are unchanged in V5** -- only the frontend integration layer changes.

### Contract Dependency Graph

```
TokenFactory (singleton, deploys per-restaurant suite)
    │
    └── deployRestaurantToken()
            │
            ├── IdentityRegistry (per restaurant)
            │       KYC whitelist: registerIdentity(), isVerified()
            │
            ├── ComplianceModule (per restaurant)
            │       Transfer rules: Reg D lockups, jurisdiction blacklists,
            │       max holders, daily volume limits
            │
            └── RMOTToken (per restaurant, ERC-3643)
                    ERC20 + Burnable + Pausable + AccessControl
                    References IdentityRegistry and ComplianceModule

Phase 2 (deployed separately):
    ├── TokenSale         USDC → RMOT purchases, KYC-gated, soft/hard cap
    ├── ChefVesting       RMOT vesting with cliff + linear schedule
    └── RevenueDistributor Epoch-based USDC distribution to RMOT holders
```

### Contract ABIs

ABIs are exported from Foundry via `make abi` into `src/lib/contracts/abis/`:

| ABI | Status in V4 | Status in V5 |
|-----|-------------|-------------|
| `RMOTToken.json` | Present | Migrate |
| `IdentityRegistry.json` | Present | Migrate |
| `ComplianceModule.json` | Present | Migrate |
| `TokenFactory.json` | Present | Migrate |
| `TokenSale.json` | Missing (Makefile exports but not present) | Add |
| `ChefVesting.json` | Missing | Add |
| `RevenueDistributor.json` | Missing | Add |
| `MockUSDC.json` | Missing | Add (dev only) |

---

## 2. V4 vs V5 Integration Model

### V4: Per-Page Hooks

```
V4 Model:
  RMOTContract.tsx (page component)
    └── useRMOTToken(tokenAddress)
          └── viem publicClient.readContract()
                └── Renders token info in a custom component

  Each page independently calls hooks.
  No agent awareness of on-chain state.
  No unified view of on-chain + off-chain data.
```

### V5: Agent Tools + Cards

```
V5 Model:
  Agent receives request for restaurant.lifecycle or restaurant.overview
    └── Calls on-chain tools:
          ├── get-token-info(tokenAddress)     → RMOTToken data
          ├── is-investor-verified(registry, wallet) → KYC status
          └── get-vesting-status(vesting, chef) → Vesting data
    └── Agent composes document with on-chain cards:
          :::card[token-overview]{restaurantId="abc"}:::
          :::card[compliance-status]{restaurantId="abc"}:::
          :::card[vesting-schedule]{restaurantId="abc"}:::

  Cards independently read on-chain state via React hooks.
  Agent can correlate on-chain and off-chain data in insights.
```

The key difference: **agents can reason across on-chain and off-chain data simultaneously**. An agent can say "Token supply is 30,000 but only 12 investors are whitelisted -- consider expanding the whitelist before opening the token sale."

---

## 3. On-Chain Agent Tools

### Read Tools

```typescript
// src/lib/mastra/tools/onchain-tools.ts

import { createTool, z } from './types';
import { publicClient } from '@/lib/contracts/client';
import { rmotTokenAbi } from '@/lib/contracts/abis/RMOTToken';
import { identityRegistryAbi } from '@/lib/contracts/abis/IdentityRegistry';
import { complianceModuleAbi } from '@/lib/contracts/abis/ComplianceModule';
import { tokenSaleAbi } from '@/lib/contracts/abis/TokenSale';
import { chefVestingAbi } from '@/lib/contracts/abis/ChefVesting';
import { revenueDistributorAbi } from '@/lib/contracts/abis/RevenueDistributor';

export const onchainTools = {
  getTokenInfo: createTool({
    id: 'get-token-info',
    description: 'Read RMOTToken on-chain state: name, symbol, totalSupply, paused, frozen accounts',
    inputSchema: z.object({ tokenAddress: z.string().regex(/^0x[a-fA-F0-9]{40}$/) }),
    execute: async ({ tokenAddress }) => {
      const address = tokenAddress as `0x${string}`;
      const [name, symbol, totalSupply, paused] = await Promise.all([
        publicClient.readContract({ address, abi: rmotTokenAbi, functionName: 'name' }),
        publicClient.readContract({ address, abi: rmotTokenAbi, functionName: 'symbol' }),
        publicClient.readContract({ address, abi: rmotTokenAbi, functionName: 'totalSupply' }),
        publicClient.readContract({ address, abi: rmotTokenAbi, functionName: 'paused' }),
      ]);
      return { name, symbol, totalSupply: totalSupply.toString(), paused };
    },
  }),

  getIdentityRegistryInfo: createTool({
    id: 'get-identity-registry-info',
    description: 'Read IdentityRegistry: verified count, check specific wallet verification',
    inputSchema: z.object({
      registryAddress: z.string().regex(/^0x[a-fA-F0-9]{40}$/),
      walletAddress: z.string().regex(/^0x[a-fA-F0-9]{40}$/).optional(),
    }),
    execute: async ({ registryAddress, walletAddress }) => {
      const address = registryAddress as `0x${string}`;
      const verifiedCount = await publicClient.readContract({
        address, abi: identityRegistryAbi, functionName: 'verifiedCount',
      });
      let isVerified = null;
      if (walletAddress) {
        isVerified = await publicClient.readContract({
          address, abi: identityRegistryAbi, functionName: 'isVerified',
          args: [walletAddress as `0x${string}`],
        });
      }
      return { verifiedCount: verifiedCount.toString(), isVerified };
    },
  }),

  getComplianceRules: createTool({
    id: 'get-compliance-rules',
    description: 'Read ComplianceModule: jurisdiction blacklists, lockup status, max holders',
    inputSchema: z.object({
      complianceAddress: z.string().regex(/^0x[a-fA-F0-9]{40}$/),
      walletAddress: z.string().regex(/^0x[a-fA-F0-9]{40}$/).optional(),
    }),
    execute: async ({ complianceAddress, walletAddress }) => {
      const address = complianceAddress as `0x${string}`;
      const result: Record<string, unknown> = {};
      if (walletAddress) {
        const lockupExpiry = await publicClient.readContract({
          address, abi: complianceModuleAbi, functionName: 'getLockupExpiry',
          args: [walletAddress as `0x${string}`],
        });
        result.lockupExpiry = lockupExpiry.toString();
        result.isLocked = Number(lockupExpiry) > Math.floor(Date.now() / 1000);
      }
      return result;
    },
  }),

  getTokenSaleStatus: createTool({
    id: 'get-token-sale-status',
    description: 'Read TokenSale: raised amount, soft/hard cap, finalized, investor count',
    inputSchema: z.object({ saleAddress: z.string().regex(/^0x[a-fA-F0-9]{40}$/) }),
    execute: async ({ saleAddress }) => {
      const address = saleAddress as `0x${string}`;
      const [totalRaised, softCap, hardCap, finalized, startTime, endTime] = await Promise.all([
        publicClient.readContract({ address, abi: tokenSaleAbi, functionName: 'totalRaised' }),
        publicClient.readContract({ address, abi: tokenSaleAbi, functionName: 'softCap' }),
        publicClient.readContract({ address, abi: tokenSaleAbi, functionName: 'hardCap' }),
        publicClient.readContract({ address, abi: tokenSaleAbi, functionName: 'finalized' }),
        publicClient.readContract({ address, abi: tokenSaleAbi, functionName: 'startTime' }),
        publicClient.readContract({ address, abi: tokenSaleAbi, functionName: 'endTime' }),
      ]);
      return {
        totalRaised: totalRaised.toString(),
        softCap: softCap.toString(),
        hardCap: hardCap.toString(),
        finalized,
        startTime: startTime.toString(),
        endTime: endTime.toString(),
        percentRaised: Number(totalRaised) / Number(hardCap) * 100,
      };
    },
  }),

  getVestingStatus: createTool({
    id: 'get-vesting-status',
    description: 'Read ChefVesting: total grant, vested amount, claimable, cliff date',
    inputSchema: z.object({
      vestingAddress: z.string().regex(/^0x[a-fA-F0-9]{40}$/),
      chefAddress: z.string().regex(/^0x[a-fA-F0-9]{40}$/),
    }),
    execute: async ({ vestingAddress, chefAddress }) => {
      const address = vestingAddress as `0x${string}`;
      const chef = chefAddress as `0x${string}`;
      const [vestedAmount, claimable] = await Promise.all([
        publicClient.readContract({
          address, abi: chefVestingAbi, functionName: 'vestedAmount', args: [chef],
        }),
        publicClient.readContract({
          address, abi: chefVestingAbi, functionName: 'claimable', args: [chef],
        }),
      ]);
      return {
        vestedAmount: vestedAmount.toString(),
        claimable: claimable.toString(),
      };
    },
  }),

  getDistributionEpoch: createTool({
    id: 'get-distribution-epoch',
    description: 'Read RevenueDistributor: current epoch, total rewards, claimable for address',
    inputSchema: z.object({
      distributorAddress: z.string().regex(/^0x[a-fA-F0-9]{40}$/),
      investorAddress: z.string().regex(/^0x[a-fA-F0-9]{40}$/).optional(),
    }),
    execute: async ({ distributorAddress, investorAddress }) => {
      const address = distributorAddress as `0x${string}`;
      const result: Record<string, unknown> = {};
      if (investorAddress) {
        const reward = await publicClient.readContract({
          address, abi: revenueDistributorAbi, functionName: 'calculateReward',
          args: [investorAddress as `0x${string}`],
        });
        result.claimableReward = reward.toString();
      }
      return result;
    },
  }),
};
```

---

## 4. On-Chain Card Components

### token-overview

Displays RMOTToken state. Used in `restaurant.overview` and `restaurant.lifecycle` views.

```typescript
// src/features/agentic-cards/TokenOverview.tsx

'use client';

import { useQuery } from '@tanstack/react-query';
import { publicClient } from '@/lib/contracts/client';
import { rmotTokenAbi } from '@/lib/contracts/abis/RMOTToken';
import { Badge } from '@/components/ui/badge';
import { CardWrapper } from './base';

interface TokenOverviewProps {
  restaurantId: string;
}

export function TokenOverview({ restaurantId }: TokenOverviewProps) {
  const { data: restaurant } = useQuery({
    queryKey: ['restaurant', restaurantId],
    queryFn: () => fetch(`/api/restaurants/${restaurantId}`, { credentials: 'include' }).then(r => r.json()),
  });

  const tokenAddress = restaurant?.onChainAddress as `0x${string}` | undefined;

  const { data: tokenInfo, isLoading } = useQuery({
    queryKey: ['token-info', tokenAddress],
    queryFn: async () => {
      if (!tokenAddress) return null;
      const [name, symbol, totalSupply, paused] = await Promise.all([
        publicClient.readContract({ address: tokenAddress, abi: rmotTokenAbi, functionName: 'name' }),
        publicClient.readContract({ address: tokenAddress, abi: rmotTokenAbi, functionName: 'symbol' }),
        publicClient.readContract({ address: tokenAddress, abi: rmotTokenAbi, functionName: 'totalSupply' }),
        publicClient.readContract({ address: tokenAddress, abi: rmotTokenAbi, functionName: 'paused' }),
      ]);
      return { name, symbol, totalSupply: totalSupply.toString(), paused };
    },
    enabled: !!tokenAddress,
  });

  return (
    <CardWrapper title="RMOT Token" isLoading={isLoading}>
      {tokenInfo && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div>
            <p className="text-xs text-muted-foreground">Symbol</p>
            <p className="font-semibold">{tokenInfo.symbol}</p>
          </div>
          <div>
            <p className="text-xs text-muted-foreground">Total Supply</p>
            <p className="font-semibold tabular-nums">{Number(tokenInfo.totalSupply).toLocaleString()}</p>
          </div>
          <div>
            <p className="text-xs text-muted-foreground">Standard</p>
            <p className="font-semibold">ERC-3643</p>
          </div>
          <div>
            <p className="text-xs text-muted-foreground">Status</p>
            <Badge variant={tokenInfo.paused ? 'destructive' : 'default'}>
              {tokenInfo.paused ? 'Paused' : 'Active'}
            </Badge>
          </div>
        </div>
      )}
      {!tokenAddress && (
        <p className="text-sm text-muted-foreground">Token not yet deployed</p>
      )}
    </CardWrapper>
  );
}
```

### compliance-status

Reads IdentityRegistry verified count and ComplianceModule rules. Shows jurisdiction restrictions, lockup status, whitelist count.

### vesting-schedule

Reads ChefVesting state. Shows cliff date, vested/unvested amounts, claimable amount with a claim button.

### sale-progress

Reads TokenSale state. Shows progress bar (raised vs hard cap), investor count, time remaining.

### revenue-claim

Reads RevenueDistributor for the current investor. Shows epoch info, registered shares, claimable USDC, and a "Claim" action button that triggers an on-chain transaction.

---

## 5. Lifecycle Plugin Mapping

Each smart contract maps to a lifecycle plugin from `docs/LIFECYCLE_PLUGIN_ARCHITECTURE.md`:

| Contract | Lifecycle Plugin | Plugin Agent Can |
|----------|-----------------|-----------------|
| TokenFactory | Token Plugin | Deploy new restaurant tokens |
| RMOTToken | Token Plugin | Read token state, pause/unpause (admin) |
| IdentityRegistry | Compliance Plugin | Register identities after KYC |
| ComplianceModule | Compliance Plugin | Set lockups, blacklist jurisdictions |
| TokenSale | Token Sale Plugin (future) | Monitor sale progress, finalize |
| ChefVesting | Chef Plugin | Create schedules, monitor cliff |
| RevenueDistributor | Treasury Plugin | Create epochs, register shares |

### Agent Execution Examples

The Compliance Plugin agent with `canExecute: true` can:
```
1. Detect KYC approval from webhook (lifecycle event: KYC_APPROVED)
2. Call IdentityRegistry.registerIdentity() via on-chain tool
3. Log event to lifecycle_events: "Identity registered on-chain for 0xABC..."
4. Update lifecycle document section with new verified count
```

The Token Plugin agent can:
```
1. Detect all prerequisites met (compliance ready, finance ready)
2. Call TokenFactory.deployRestaurantToken() via on-chain tool
3. Monitor transaction confirmation
4. Stream progress: "Token deployment submitted. Tx: 0x... Waiting for confirmation..."
5. On confirmation: trigger PLUGIN_READY lifecycle event
```

---

## 6. Wallet & Transaction Flow

On-chain write operations (deploy token, register identity, claim revenue) require wallet signatures. V5 uses the same Alchemy Account Kit (ERC-4337 smart accounts) from V4.

### Flow

```
Agent or Card needs to execute on-chain write
    │
    ├── Card displays transaction preview
    │   (gas estimate, action description, confirmation button)
    │
    ├── User clicks "Confirm"
    │
    ├── Alchemy Account Kit sends UserOperation
    │   (gasless via paymaster on Base Sepolia)
    │
    ├── Card shows pending state with tx hash
    │
    ├── Poll for confirmation
    │
    └── Card updates with success/failure
        Agent may stream follow-up commentary
```

### Wallet Card

The `wallet-card` from `02-CARD-SYSTEM.md` wraps the V4 `AlchemySmartAccount` component. It shows:
- Smart account address
- Signer management
- Balance (ETH + USDC)
- Transaction history

This is one of the more complex cards because it integrates with Alchemy Account Kit's React hooks. It may delegate to a sub-component rather than being fully self-contained.

---

## 7. Chain Configuration

Migrated from V4's `src/lib/contracts/client.ts` and `src/lib/contracts/addresses.ts`:

```typescript
// src/lib/contracts/client.ts (same structure as V4)

import { createPublicClient, http } from 'viem';
import { baseSepolia, base, foundry } from 'viem/chains';

const chainEnv = process.env.NEXT_PUBLIC_CHAIN_ENV ?? 'base-sepolia';

const chains = {
  local: foundry,
  'base-sepolia': baseSepolia,
  'base-mainnet': base,
} as const;

export const publicClient = createPublicClient({
  chain: chains[chainEnv as keyof typeof chains],
  transport: http(chainEnv === 'local'
    ? 'http://127.0.0.1:8545'
    : `https://base-sepolia.g.alchemy.com/v2/${process.env.NEXT_PUBLIC_ALCHEMY_API_KEY}`
  ),
});
```

### Address Resolution

Contract addresses per restaurant are stored in the database (`restaurants.onChainAddress`, `restaurants.spvContractAddress`) and in the `restaurant_plugins` table (lifecycle architecture). The agent resolves addresses by querying the API, not by hardcoding.

---

## 8. File Structure

```
src/lib/contracts/
  client.ts                          # Viem public client (migrated from V4)
  addresses.ts                       # Chain-specific addresses (migrated from V4)
  abis/
    RMOTToken.json                   # Migrated from V4
    IdentityRegistry.json            # Migrated from V4
    ComplianceModule.json            # Migrated from V4
    TokenFactory.json                # Migrated from V4
    TokenSale.json                   # NEW (export via make abi)
    ChefVesting.json                 # NEW
    RevenueDistributor.json          # NEW
    MockUSDC.json                    # NEW (dev only)

src/hooks/
  useRMOTToken.ts                    # Migrated from V4 (used by TokenOverview card)
  useIdentityRegistry.ts             # Migrated from V4
  useTokenFactory.ts                 # Migrated from V4

src/lib/mastra/tools/
  onchain-tools.ts                   # All on-chain read/write agent tools

src/features/agentic-cards/
  TokenOverview.tsx                  # Token info card
  ComplianceStatus.tsx               # Compliance card
  VestingSchedule.tsx                # Vesting card
  SaleProgress.tsx                   # Token sale card
  RevenueClaim.tsx                   # Revenue claim card

contracts/                           # UNCHANGED -- Foundry project copied as-is
  src/
  test/
  script/
  foundry.toml
  Makefile
```

---

*Previous: [05-SCREEN-CONSOLIDATION.md](./05-SCREEN-CONSOLIDATION.md) | Next: [07-MIGRATION-MAP.md](./07-MIGRATION-MAP.md)*
