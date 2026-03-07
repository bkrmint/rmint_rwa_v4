"use client";

import { useCopilotReadable } from "@copilotkit/react-core";

interface ScreenCopilotConfig {
  screenId: string;
  screenTitle: string;
  screenDescription: string;
  data: Record<string, unknown>;
  suggestedPrompts: string[];
}

export function useScreenCopilot(config: ScreenCopilotConfig) {
  useCopilotReadable({
    description: `Current screen: ${config.screenTitle}. ${config.screenDescription}`,
    value: { screenId: config.screenId, ...config.data },
  });
}
