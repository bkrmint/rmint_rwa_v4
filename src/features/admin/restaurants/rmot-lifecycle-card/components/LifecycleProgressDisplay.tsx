"use client";

import { Phase } from "../types";
import PhaseDisplayCard from "./PhaseDisplayCard";

interface LifecycleProgressDisplayProps {
  phases: Phase[];
}

export default function LifecycleProgressDisplay({ phases }: LifecycleProgressDisplayProps) {
  return (
    <div className="flex flex-col gap-6">
      {phases.map((phase) => (
        <PhaseDisplayCard
          key={phase.id}
          title={phase.title}
          stages={phase.stages}
          actionButtonText={phase.actionButtonText}
        />
      ))}
    </div>
  );
}
