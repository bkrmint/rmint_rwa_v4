"use client";

import React from 'react';
import { RatioToken, ratioTokens, GapToken, gapTokens } from './tokens';

interface MainColumnProps {
  children: React.ReactNode;
  className?: string;
}

/**
 * MainColumn component to be used within LayoutMainWithSidebar
 * For primary content area
 */
export const MainColumn: React.FC<MainColumnProps> = ({ 
  children,
  className = '' 
}) => {
  return (
    <div className={className}>
      {children}
    </div>
  );
};

interface SidebarColumnProps {
  children: React.ReactNode;
  className?: string;
}

/**
 * SidebarColumn component to be used within LayoutMainWithSidebar
 * For stacked half-width cards or secondary content
 */
export const SidebarColumn: React.FC<SidebarColumnProps> = ({
  children,
  className = ''
}) => {
  return (
    <div className={`space-y-4 ${className}`}>
      {children}
    </div>
  );
};

interface LayoutMainWithSidebarProps {
  children: React.ReactNode;
  ratio?: RatioToken;
  gap?: GapToken;
  reverseOnMobile?: boolean;
  className?: string;
}

/**
 * LayoutMainWithSidebar (Layout D)
 * Asymmetrical layout with a primary content area and a sidebar containing stacked half-width cards
 */
export const LayoutMainWithSidebar: React.FC<LayoutMainWithSidebarProps> = ({
  children,
  ratio = '7:5',
  gap = 'medium',
  reverseOnMobile = false,
  className = ''
}) => {
  return (
    <div className={`
      grid ${ratioTokens[ratio]} ${gapTokens[gap]} mb-6
      ${reverseOnMobile ? 'flex-col-reverse sm:block' : ''}
      ${className}
    `}>
      {children}
    </div>
  );
};
