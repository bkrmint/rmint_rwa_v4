"use client";

import React from 'react';
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { HeightToken } from '../tokens';
import { ScrollArea } from '../ScrollArea';

interface HeroCardProps {
  title: string;
  description?: string;
  children?: React.ReactNode;
}

/**
 * HeroCard - For use in LayoutHero (Layout A)
 */
export const HeroCard: React.FC<HeroCardProps> = ({ 
  title, 
  description,
  children 
}) => {
  return (
    <Card className="w-full border-2 border-primary/20 shadow-lg">
      <CardHeader className="bg-primary/5">
        <CardTitle className="text-2xl">{title}</CardTitle>
        {description && <CardDescription>{description}</CardDescription>}
      </CardHeader>
      {children && (
        <CardContent className="py-4">
          {children}
        </CardContent>
      )}
    </Card>
  );
};

interface InfoCardProps {
  title: string;
  value: string | number;
  subtext?: string;
  icon?: React.ReactNode;
  highlight?: boolean;
}

/**
 * InfoCard - For use in LayoutInfoCards (Layout B)
 */
export const InfoCard: React.FC<InfoCardProps> = ({ 
  title, 
  value, 
  subtext, 
  icon,
  highlight = false 
}) => {
  return (
    <Card className={`
      border ${highlight ? 'border-primary/50 bg-primary/5' : 'border-muted'}
    `}>
      <CardContent className="pt-6 px-4">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm font-medium text-muted-foreground">{title}</p>
            <p className="text-2xl font-bold">{value}</p>
            {subtext && <p className="text-xs text-muted-foreground mt-1">{subtext}</p>}
          </div>
          {icon && <div className="text-muted-foreground">{icon}</div>}
        </div>
      </CardContent>
    </Card>
  );
};

interface ContentCardProps {
  title: string;
  description?: string;
  children?: React.ReactNode;
  fixedContentHeight?: HeightToken;
}

/**
 * ContentCard - For use in Column layouts (Layouts C & D)
 */
export const ContentCard: React.FC<ContentCardProps> = ({ 
  title, 
  description,
  children,
  fixedContentHeight = 'auto'
}) => {
  return (
    <Card className="border shadow-sm w-full">
      <CardHeader>
        <CardTitle>{title}</CardTitle>
        {description && <CardDescription>{description}</CardDescription>}
      </CardHeader>
      {children && (
        <CardContent>
          {fixedContentHeight === 'auto' ? children : (
            <ScrollArea height={fixedContentHeight}>
              {children}
            </ScrollArea>
          )}
        </CardContent>
      )}
    </Card>
  );
};

interface ActionCardProps {
  title: string;
  description?: string;
  actionBtn?: string;
  onAction?: () => void;
  children?: React.ReactNode;
  fixedContentHeight?: HeightToken;
}

/**
 * ActionCard - For use in LayoutAction (Layout E) or SidebarColumn (Layout D)
 * Only card type that should include buttons according to design system rules
 */
export const ActionCard: React.FC<ActionCardProps> = ({ 
  title, 
  description,
  actionBtn,
  onAction = () => {},
  children,
  fixedContentHeight = 'auto'
}) => {
  return (
    <Card className="border shadow-sm w-full">
      <CardHeader>
        <CardTitle>{title}</CardTitle>
        {description && <CardDescription>{description}</CardDescription>}
      </CardHeader>
      {children && (
        <CardContent>
          {fixedContentHeight === 'auto' ? children : (
            <ScrollArea height={fixedContentHeight}>
              {children}
            </ScrollArea>
          )}
        </CardContent>
      )}
      {actionBtn && (
        <CardFooter>
          <Button onClick={onAction}>{actionBtn}</Button>
        </CardFooter>
      )}
    </Card>
  );
};
