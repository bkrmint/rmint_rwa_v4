"use client";

import { ReactNode } from "react";
import { CopilotKit } from "@copilotkit/react-core";
import {
  useCopilotReadable,
  useCopilotAction,
} from "@copilotkit/react-core";
import { useRouter, usePathname } from "next/navigation";
import { useAtom } from "jotai";
import { copilotSidebarOpenAtom } from "@/lib/jotai/atoms";
import { CopilotPanel } from "@/components/chat/CopilotPanel";
import { BrainCircuit, Loader2 } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";

const INVESTOR_SCREENS = [
  "dashboard",
  "opportunities",
  "portfolio",
  "returns",
  "transactions",
  "dividends",
  "tax-documents",
  "market-insights",
  "portfolio-analysis",
  "profile/details",
  "profile/kyc",
  "bank-transfer",
  "wallet/smart-account",
  "wallet/signers",
  "wallet/personal",
  "settings",
] as const;

export default function InvestorLayout({ children }: { children: ReactNode }) {
  return (
    <CopilotKit runtimeUrl="/api/copilotkit">
      <InvestorLayoutInner>{children}</InvestorLayoutInner>
    </CopilotKit>
  );
}

function InvestorLayoutInner({ children }: { children: ReactNode }) {
  const { isReady, isLoading } = useAuth();
  const [copilotOpen, setCopilotOpen] = useAtom(copilotSidebarOpenAtom);
  const router = useRouter();
  const pathname = usePathname();

  useCopilotReadable({
    description:
      "Current investor screen and navigation context. Use this to understand what the user is currently viewing.",
    value: {
      currentPath: pathname,
      role: "investor",
      availableScreens: INVESTOR_SCREENS,
    },
  });

  useCopilotAction({
    name: "navigateToScreen",
    description:
      "Navigate the investor to a different screen. Use the screen parameter from the availableScreens list.",
    parameters: [
      {
        name: "screen",
        type: "string",
        description: `One of: ${INVESTOR_SCREENS.join(", ")}`,
      },
    ],
    handler: ({ screen }: { screen: string }) => {
      router.push(`/investor/${screen}`);
    },
  });

  if (!isReady && isLoading) {
    return (
      <div className="flex h-full items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  return (
    <div className="flex h-full overflow-hidden">
      <div className="flex-1 min-w-0 overflow-y-auto overflow-x-auto">
        <div className="px-6 py-6">{children}</div>
      </div>
      {copilotOpen && <CopilotPanel onClose={() => setCopilotOpen(false)} />}
      {!copilotOpen && (
        <button
          type="button"
          onClick={() => setCopilotOpen(true)}
          className="hidden lg:flex fixed bottom-6 right-6 z-50 items-center gap-2 px-4 py-2.5 rounded-full bg-primary text-primary-foreground shadow-lg hover:shadow-xl transition-all hover:scale-105"
        >
          <BrainCircuit className="h-4 w-4" />
          <span className="text-sm font-medium">AI Advisor</span>
        </button>
      )}
    </div>
  );
}
