"use client";

import React from 'react';
import { HeightToken } from './tokens';
import { ScrollArea } from './ScrollArea';

interface LayoutHeroProps {
  children: React.ReactNode;
  fixedHeight?: HeightToken;
  className?: string;
}

/**
 * LayoutHero (Layout A)
 * Full-width container for prominent content, page headers, or overview information.
 */
export const LayoutHero: React.FC<LayoutHeroProps> = ({ 
  children, 
  fixedHeight = 'auto',
  className = ''
}) => {
  return (
    <div className={`w-full mb-6 ${className}`}>
      {fixedHeight === 'auto' ? (
        children
      ) : (
        <ScrollArea height={fixedHeight}>
          {children}
        </ScrollArea>
      )}
    </div>
  );
};
