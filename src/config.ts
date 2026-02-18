import { sepolia, alchemy } from "@account-kit/infra";
import { AlchemyAccountsUIConfig, createConfig, cookieStorage } from "@account-kit/react";
import { QueryClient } from "@tanstack/react-query";

// Create a client
export const queryClient = new QueryClient();

// UI Configuration for Alchemy Account Kit
const uiConfig: AlchemyAccountsUIConfig = {
  illustrationStyle: "linear",
  auth: {
    sections: [[{ type: "email" }], [{ type: "passkey" }]],
    addPasskeyOnSignup: true,
  },
};

// When using SSR, you need to be able to create a config per request
// This is to avoid sharing state between requests (eg. signed in users)
export const config = () =>
  createConfig(
    {
      transport: alchemy({ apiKey: "3EZj8Q5qYWh_OpS6J_9FV" }),
      chain: sepolia,
      ssr: true,
      storage: cookieStorage,
    },
    uiConfig
  ); 