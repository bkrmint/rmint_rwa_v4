"use client";

import { ReactNode } from 'react';

interface InvestorLayoutProps {
  children: React.ReactNode;
}

export default function InvestorLayout({ children }: InvestorLayoutProps) {
  return (
    <div className="max-w-7xl mx-auto">
      {children}
    </div>
  );
} 