import { sepolia, alchemy } from "@account-kit/infra";
import { AlchemyAccountsUIConfig, createConfig, cookieStorage } from "@account-kit/react";
import { QueryClient } from "@tanstack/react-query";

export const queryClient = new QueryClient();

const uiConfig: AlchemyAccountsUIConfig = {
  illustrationStyle: "linear",
  auth: {
    sections: [
      [{ type: "email" }],
      [{ type: "social", authProviderId: "google", mode: "popup" }],
    ],
    addPasskeyOnSignup: false,
  },
};

// Account Kit uses Sepolia for authentication / smart account provisioning.
// Contract interactions target Base Sepolia via separate viem clients in src/hooks/.
// When the Alchemy app is reconfigured for Base Sepolia, switch chain here too.
export const config = () =>
  createConfig(
    {
      transport: alchemy({ apiKey: process.env.NEXT_PUBLIC_ALCHEMY_API_KEY || "" }),
      chain: sepolia,
      ssr: true,
      storage: cookieStorage,
      enablePopupOauth: true,
    },
    uiConfig
  ); 