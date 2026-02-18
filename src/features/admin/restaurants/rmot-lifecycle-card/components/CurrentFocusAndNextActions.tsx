"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { FocusStatusItem, RecommendedAction } from "../types";

interface CurrentFocusAndNextActionsProps {
  focusStatus: FocusStatusItem;
  recommendedActions: RecommendedAction[];
}

export default function CurrentFocusAndNextActions({
  focusStatus,
  recommendedActions,
}: CurrentFocusAndNextActionsProps) {
  return (
    <div className="grid gap-6 grid-cols-1 md:grid-cols-2">
      {/* Current Focus Status */}
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-base">Current focus / status</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            <p className="text-sm font-medium">
              • Phase: <span className="text-primary">{focusStatus.phase}</span>
            </p>
            <p className="text-sm font-medium">
              • Stage: <span className="text-primary">{focusStatus.stage}</span>
            </p>
            {focusStatus.details.map((detail, index) => (
              <p key={index} className="text-sm text-muted-foreground pl-4">
                - {detail}
              </p>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Recommended Next Actions */}
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-base">Recommended next actions</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {recommendedActions.map((action, index) => (
              <div key={index} className="space-y-1">
                <p className="text-sm font-medium">• {action.title}</p>
                <p className="text-xs text-muted-foreground pl-4">
                  {action.description}
                </p>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
