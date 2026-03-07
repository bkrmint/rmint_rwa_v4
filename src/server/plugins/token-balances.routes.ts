import { Elysia, t } from "elysia";

const ALCHEMY_API_KEY = process.env.NEXT_PUBLIC_ALCHEMY_API_KEY || "";
const ALCHEMY_BASE_URL = `https://eth-sepolia.g.alchemy.com/v2/${ALCHEMY_API_KEY}`;

interface AlchemyTokenBalance {
  contractAddress: string;
  tokenBalance: string;
}

interface TokenMetadata {
  name: string;
  symbol: string;
  decimals: number;
  logo: string | null;
}

export const tokenBalanceRoutes = new Elysia({
  prefix: "/token-balances",
}).get(
  "/",
  async ({ query, set }) => {
    const { address } = query;

    const [ethBalanceRes, tokenBalancesRes] = await Promise.all([
      fetch(ALCHEMY_BASE_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          jsonrpc: "2.0",
          id: 1,
          method: "eth_getBalance",
          params: [address, "latest"],
        }),
      }),
      fetch(ALCHEMY_BASE_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          jsonrpc: "2.0",
          id: 2,
          method: "alchemy_getTokenBalances",
          params: [address],
        }),
      }),
    ]);

    const ethData = await ethBalanceRes.json();
    const tokenData = await tokenBalancesRes.json();

    const ethBalance = ethData.result
      ? parseInt(ethData.result, 16) / 1e18
      : 0;

    const balances: {
      symbol: string;
      name: string;
      balance: string;
      contractAddress: string | null;
      decimals: number;
      logo: string | null;
    }[] = [
      {
        symbol: "ETH",
        name: "Ethereum",
        balance: ethBalance.toFixed(6),
        contractAddress: null,
        decimals: 18,
        logo: null,
      },
    ];

    const tokenBalances: AlchemyTokenBalance[] =
      tokenData.result?.tokenBalances?.filter(
        (tb: AlchemyTokenBalance) =>
          tb.tokenBalance &&
          tb.tokenBalance !== "0x0" &&
          tb.tokenBalance !== "0x"
      ) || [];

    if (tokenBalances.length > 0) {
      const metadataPromises = tokenBalances.map((tb) =>
        fetch(ALCHEMY_BASE_URL, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            jsonrpc: "2.0",
            id: 3,
            method: "alchemy_getTokenMetadata",
            params: [tb.contractAddress],
          }),
        }).then((r) => r.json())
      );

      const metadataResults = await Promise.all(metadataPromises);

      tokenBalances.forEach((tb, i) => {
        const meta: TokenMetadata = metadataResults[i]?.result || {};
        const rawBal = BigInt(tb.tokenBalance);
        const decimals = meta.decimals || 18;
        const formatted = Number(rawBal) / Math.pow(10, decimals);

        if (formatted > 0) {
          balances.push({
            symbol: meta.symbol || "???",
            name: meta.name || "Unknown Token",
            balance: formatted.toFixed(Math.min(decimals, 6)),
            contractAddress: tb.contractAddress,
            decimals,
            logo: meta.logo || null,
          });
        }
      });
    }

    return { balances };
  },
  {
    query: t.Object({
      address: t.String(),
    }),
  }
);
