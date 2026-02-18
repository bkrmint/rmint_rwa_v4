"use client";

import React from 'react';
import { RatioToken, ratioTokens, GapToken, gapTokens } from './tokens';

interface ColumnProps {
  children: React.ReactNode;
  className?: string;
}

/**
 * Column component to be used within LayoutTwoColumn
 */
export const Column: React.FC<ColumnProps> = ({ 
  children,
  className = '' 
}) => {
  return (
    <div className={className}>
      {children}
    </div>
  );
};

interface LayoutTwoColumnProps {
  children: React.ReactNode;
  ratio?: RatioToken;
  gap?: GapToken;
  className?: string;
}

/**
 * LayoutTwoColumn (Layout C)
 * Two-column layout with customizable width ratios
 */
export const LayoutTwoColumn: React.FC<LayoutTwoColumnProps> = ({
  children,
  ratio = '1:1',
  gap = 'medium',
  className = ''
}) => {
  return (
    <div className={`grid ${ratioTokens[ratio]} ${gapTokens[gap]} mb-6 ${className}`}>
      {children}
    </div>
  );
};
