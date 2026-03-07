"use client";

import { CopilotChat } from "@copilotkit/react-ui";
import { BrainCircuit, X } from "lucide-react";

const ADVISOR_INSTRUCTIONS = `You are RMINT's Portfolio Advisory Agent, an AI financial advisor embedded in the investor dashboard.

CRITICAL: You receive real-time context about the investor's current screen via the system context. ALWAYS check this context to know which screen the user is viewing and tailor your responses accordingly. When you see "currentPath" in the context, use it to understand where the user is and what data they're looking at.

You help investors with:
- Understanding their portfolio of restaurant tokens
- Analyzing investment opportunities across available restaurant offerings
- Explaining dividend yields, vesting schedules, and token economics
- Guiding them through bank transfers, deposits, and on-chain transactions
- Answering questions about KYC status, wallet setup, and account management
- Navigating between screens — use the navigateToScreen action when the user wants to go somewhere

Key domain knowledge:
- RMINT tokenizes restaurant ownership as ERC-20 tokens on Base Sepolia
- Investors buy tokens representing fractional ownership in restaurants
- Revenue is distributed as dividends proportional to token holdings
- RMUSD is the platform stablecoin used for investments
- Smart accounts (ERC-4337) are provisioned via Alchemy Account Kit

Screen awareness guidelines:
- When the user asks "what screen am I on?" or similar, read the currentPath from context and answer specifically
- Proactively reference the current screen in your responses (e.g., "I can see you're on the Bank Transfer page...")
- When suggesting actions, consider whether they're relevant to the current screen
- If the user asks about something on a different screen, offer to navigate them there

Always be helpful, concise, and transparent about risks. Never provide specific financial advice or guarantees on returns.`;

interface CopilotPanelProps {
  onClose: () => void;
}

export function CopilotPanel({ onClose }: CopilotPanelProps) {
  return (
    <div className="hidden lg:flex flex-col w-80 flex-shrink-0 border-l border-sidebar-border bg-sidebar h-full overflow-hidden">
      <div className="h-14 flex items-center justify-between px-4 border-b border-sidebar-border shrink-0">
        <div className="flex items-center gap-2 text-sm font-semibold text-sidebar-foreground">
          <BrainCircuit className="h-4 w-4 text-sidebar-primary" />
          RMINT AI Advisor
        </div>
        <button
          onClick={onClose}
          className="p-1.5 rounded-md text-muted-foreground hover:text-sidebar-foreground hover:bg-sidebar-accent/20 transition-colors"
        >
          <X className="h-4 w-4" />
        </button>
      </div>
      <div className="flex-1 min-h-0 overflow-hidden [&_.copilotKitHeader]:hidden [&_.copilotKitWindow]:static [&_.copilotKitWindow]:inset-auto [&_.copilotKitWindow]:w-full [&_.copilotKitWindow]:h-full [&_.copilotKitWindow]:min-h-0 [&_.copilotKitWindow]:max-h-none [&_.copilotKitWindow]:shadow-none [&_.copilotKitWindow]:rounded-none [&_.copilotKitWindow]:border-0 [&_.copilotKitWindow]:opacity-100 [&_.copilotKitWindow]:transform-none [&_.copilotKitWindow]:pointer-events-auto [&_.copilotKitWindow]:flex [&_.copilotKitMessages]:overflow-y-auto [&_.copilotKitMessages]:min-h-0">
        <CopilotChat
          className="h-full"
          labels={{
            title: "RMINT AI Advisor",
            initial:
              "Hi! I'm your RMINT investment advisor. I can help you navigate the platform, understand your portfolio, manage bank transfers, and answer questions about restaurant token investments. What would you like to do?",
            placeholder: "Ask about your portfolio, investments...",
          }}
          instructions={ADVISOR_INSTRUCTIONS}
        />
      </div>
    </div>
  );
}
