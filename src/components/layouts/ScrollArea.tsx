"use client";

import React from 'react';
import { HeightToken, heightTokens } from './tokens';

interface ScrollAreaProps {
  children: React.ReactNode;
  height?: HeightToken;
  minHeight?: HeightToken;
  className?: string;
}

/**
 * ScrollArea component for managing content with fixed height and overflow
 * Use this to create a constrained vertical space with scrolling
 */
export const ScrollArea: React.FC<ScrollAreaProps> = ({ 
  children, 
  height = 'auto',
  minHeight = 'auto',
  className = '' 
}) => {
  const getStyle = () => {
    const style: React.CSSProperties = {};
    
    if (height !== 'auto') {
      style.height = heightTokens[height];
    }
    
    if (minHeight !== 'auto') {
      style.minHeight = heightTokens[minHeight];
    }
    
    return style;
  };
  
  return (
    <div 
      className={`overflow-auto ${className} scrollbar-thin scrollbar-thumb-rounded scrollbar-thumb-neutral-300 hover:scrollbar-thumb-neutral-400`}
      style={getStyle()}
    >
      {children}
    </div>
  );
};
