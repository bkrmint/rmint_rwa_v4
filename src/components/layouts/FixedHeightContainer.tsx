"use client";

import React from 'react';
import { HeightToken, heightTokens } from './tokens';

interface FixedHeightContainerProps {
  children: React.ReactNode;
  height: HeightToken;
  className?: string;
}

/**
 * FixedHeightContainer ensures a consistent height regardless of content
 * Content will scroll if it exceeds the container height
 */
export const FixedHeightContainer: React.FC<FixedHeightContainerProps> = ({ 
  children, 
  height,
  className = '' 
}) => {
  const heightValue = height !== 'auto' ? heightTokens[height] : 'auto';
  
  return (
    <div 
      className={`${className} overflow-auto scrollbar-thin scrollbar-thumb-rounded scrollbar-thumb-neutral-300 hover:scrollbar-thumb-neutral-400`}
      style={{ height: heightValue }}
    >
      {children}
    </div>
  );
};
