"use client";

import { ReactNode } from "react";
import { CopilotKit } from "@copilotkit/react-core";
import { useAuth } from "@/hooks/useAuth";
import { Loader2 } from "lucide-react";

export default function ChefLayout({ children }: { children: ReactNode }) {
  const { isReady, isLoading } = useAuth();

  if (!isReady && isLoading) {
    return (
      <div className="flex h-full items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  return (
    <CopilotKit runtimeUrl="/api/copilotkit">
      <div className="h-full overflow-y-auto overflow-x-auto px-6">
        <div className="py-6">{children}</div>
      </div>
    </CopilotKit>
  );
}
