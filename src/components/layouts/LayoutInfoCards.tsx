"use client";

import React from 'react';
import { GapToken, gapTokens } from './tokens';

interface LayoutInfoCardsProps {
  children: React.ReactNode;
  columns: 2 | 3 | 4;
  gap?: GapToken;
  className?: string;
}

/**
 * LayoutInfoCards (Layout B)
 * Grid layout for displaying 2-4 small information cards in a row
 */
export const LayoutInfoCards: React.FC<LayoutInfoCardsProps> = ({
  children,
  columns = 4,
  gap = 'medium',
  className = ''
}) => {
  const columnClasses = {
    2: 'grid-cols-1 sm:grid-cols-2',
    3: 'grid-cols-1 sm:grid-cols-2 md:grid-cols-3',
    4: 'grid-cols-1 sm:grid-cols-2 md:grid-cols-4'
  };
  
  return (
    <div className={`grid ${columnClasses[columns]} ${gapTokens[gap]} mb-6 ${className}`}>
      {children}
    </div>
  );
};
