"use client";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { CheckCircle, Circle, Clock } from "lucide-react";
import { StageStatus } from "../types";

interface PhaseDisplayCardProps {
  title: string;
  stages: StageStatus[];
  actionButtonText: string;
  onAction?: () => void;
}

export default function PhaseDisplayCard({
  title,
  stages,
  actionButtonText,
  onAction = () => {},
}: PhaseDisplayCardProps) {
  // Determine if any stage is in progress, which would make this the current phase
  const isCurrentPhase = stages.some(stage => stage.status === 'in-progress');
  
  const getStatusIcon = (status: string) => {
    switch(status) {
      case 'completed':
        return <CheckCircle className="h-4 w-4 text-green-500" />;
      case 'in-progress':
        return <Clock className="h-4 w-4 text-amber-500 animate-pulse" />;
      default:
        return <Circle className="h-4 w-4 text-gray-300" />;
    }
  };

  const getStatusText = (status: string, date?: string) => {
    if (status === 'completed' && date) {
      return date;
    }
    if (status === 'in-progress') {
      return 'In Progress';
    }
    return 'Pending';
  };

  return (
    <Card className={`border ${isCurrentPhase ? 'border-primary/50 bg-primary/5 shadow-sm' : 'border-border/50'}`}>
      <CardHeader className="px-4 py-3 border-b border-border/30">
        <h3 className="text-sm font-medium">{title}</h3>
      </CardHeader>
      <CardContent className="p-4 space-y-4">
        <div className="grid grid-cols-2 gap-x-6 gap-y-3">
          {stages.map((stage, index) => (
            <div key={index} className="flex items-center gap-2">
              <div className="flex-shrink-0">
                {getStatusIcon(stage.status)}
              </div>
              <div className="flex flex-col">
                <p className="text-sm font-medium">{stage.name}</p>
                <p className="text-xs text-muted-foreground">
                  {getStatusText(stage.status, stage.date)}
                </p>
              </div>
            </div>
          ))}
        </div>
        
        <div className="flex justify-end mt-2">
          <Button 
            size="sm" 
            variant={isCurrentPhase ? "default" : "outline"}
            onClick={onAction}
          >
            {actionButtonText}
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
