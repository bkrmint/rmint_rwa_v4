"use client";

import React from 'react';
import { HeightToken, heightTokens, GapToken, gapTokens } from './tokens';

interface FixedHeightGridProps {
  children: React.ReactNode;
  columns: 1 | 2 | 3 | 4;
  itemHeight: HeightToken;
  gap?: GapToken;
  className?: string;
}

/**
 * FixedHeightGrid ensures all items in the grid have the same height
 * regardless of their content, maintaining a consistent layout structure
 */
export const FixedHeightGrid: React.FC<FixedHeightGridProps> = ({
  children,
  columns = 1,
  itemHeight,
  gap = 'medium',
  className = ''
}) => {
  const heightValue = itemHeight !== 'auto' ? heightTokens[itemHeight] : 'auto';
  
  const columnClasses = {
    1: 'grid-cols-1',
    2: 'grid-cols-1 sm:grid-cols-2',
    3: 'grid-cols-1 sm:grid-cols-2 md:grid-cols-3',
    4: 'grid-cols-1 sm:grid-cols-2 md:grid-cols-4'
  };
  
  // Clone children and wrap them in fixed height containers
  const wrappedChildren = React.Children.map(children, child => {
    if (!React.isValidElement(child)) return child;
    
    return (
      <div 
        className="overflow-auto scrollbar-thin scrollbar-thumb-rounded scrollbar-thumb-neutral-300 hover:scrollbar-thumb-neutral-400" 
        style={{ height: heightValue }}
      >
        {child}
      </div>
    );
  });
  
  return (
    <div className={`grid ${columnClasses[columns]} ${gapTokens[gap]} ${className}`}>
      {wrappedChildren}
    </div>
  );
};
