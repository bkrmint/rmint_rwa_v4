"use client";

import React from 'react';
import { HeightToken } from './tokens';
import { ScrollArea } from './ScrollArea';

interface LayoutActionProps {
  children: React.ReactNode;
  fixedHeight?: HeightToken;
  className?: string;
}

/**
 * LayoutAction (Layout E)
 * Full-width container for important actions, forms, or interactive content
 */
export const LayoutAction: React.FC<LayoutActionProps> = ({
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
